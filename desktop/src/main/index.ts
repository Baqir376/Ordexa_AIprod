// Electron main process. Owns the local database and the session token; the renderer only talks to it
// through the small IPC surface below (no Node access in the UI).

import { type ChildProcess, spawn } from 'node:child_process'
import { existsSync, mkdirSync, openSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'

import { app, BrowserWindow, dialog, ipcMain, Menu, shell } from 'electron'

import { apiRequest, checkServerUrl } from '../core/api'
import { OrdexaClient } from '../core/client'
import type { DraftInvoice } from '../core/types'

const SYNC_INTERVAL_MS = 30_000
// Laptop edition (judges, trials): the installer carries its own database and server under resources/server, and
// this app starts them on this PC. ORDEXA_LOCAL_SERVER_DIR points at an unpacked kit when running from source.
const LOCAL_SERVER_DIR = app.isPackaged ? join(process.resourcesPath, 'server') : process.env.ORDEXA_LOCAL_SERVER_DIR
const LOCAL_MODE = Boolean(LOCAL_SERVER_DIR && existsSync(join(LOCAL_SERVER_DIR, 'app', 'run_local.py')))
const LOCAL_URL = 'http://127.0.0.1:47800'
// New businesses ask Ordexa (the cloud server) for an account, even from the laptop edition: an Ordexa owner approves
// them in the Owner dashboard before they can sign in.
const CLOUD_URL = process.env.ORDEXA_CLOUD_URL ?? 'https://ordexa-api-d4x7.onrender.com'
const DEFAULT_SERVER = LOCAL_MODE ? LOCAL_URL : (process.env.ORDEXA_SERVER_URL ?? 'http://127.0.0.1:8000')
let localServer: ChildProcess | null = null
let startingUp = LOCAL_MODE // the splash closes before the main window opens: not a reason to quit

let client: OrdexaClient
let win: BrowserWindow | null = null

// Separate profile (tests, demos of two PCs on one machine).
if (process.env.ORDEXA_DATA_DIR) app.setPath('userData', process.env.ORDEXA_DATA_DIR)

// Two copies writing the same local database would corrupt the invoice series.
if (!app.requestSingleInstanceLock()) {
  app.quit()
}

function notifyState(): void {
  win?.webContents.send('ordexa:state', client.state())
}

function createWindow(): void {
  win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 640,
    title: 'Ordexa ERP',
    backgroundColor: '#F6F7F9',
    show: false,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  })
  win.once('ready-to-show', () => win?.show())
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) void shell.openExternal(url)
    return { action: 'deny' }
  })
  if (process.env.ELECTRON_RENDERER_URL) void win.loadURL(process.env.ELECTRON_RENDERER_URL)
  else void win.loadFile(join(__dirname, '../renderer/index.html'))
}

/** Wrap a handler so errors reach the UI as { error } instead of crashing the IPC call. */
function handle<A extends unknown[], R>(channel: string, fn: (...args: A) => R | Promise<R>): void {
  ipcMain.handle(channel, async (_e, ...args) => {
    try {
      return { ok: true, value: await fn(...(args as A)) }
    } catch (err) {
      return { ok: false, error: (err as Error).message }
    }
  })
}

function requireUser(): void {
  if (!client.currentUser()) throw new Error('Please sign in.')
}

function backupDir(): string {
  return join(app.getPath('documents'), 'Ordexa Backups')
}

/** Owner backup: full export of the business from the server, gzipped, saved on this PC. */
async function saveBackup(): Promise<string> {
  const data = await client.request('GET', '/api/v1/backup/export')
  const dir = backupDir()
  mkdirSync(dir, { recursive: true })
  const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')
  const file = join(dir, `${client.store.getMeta('tenant_code')}-${stamp}.json.gz`)
  writeFileSync(file, gzipSync(JSON.stringify(data)))
  client.store.setMeta('last_backup_at', new Date().toISOString())
  client.store.setMeta('last_backup_file', file)
  return file
}

async function autoBackup(): Promise<void> {
  const user = client.currentUser()
  if (!user?.online || !user.permissions.includes('settings.configure')) return
  const last = client.store.getMeta('last_backup_at')
  if (last && Date.now() - Date.parse(last) < 20 * 3600_000) return
  try {
    await saveBackup()
  } catch {
    // retried at the next sign-in; billing is never affected
  }
}

function localDataDir(): string {
  return join(app.getPath('userData'), 'local-server')
}

async function serverUp(): Promise<boolean> {
  try {
    const r = await fetch(`${LOCAL_URL}/health`, { signal: AbortSignal.timeout(2000) })
    return r.ok
  } catch {
    return false
  }
}

/** Start the bundled PostgreSQL + Ordexa server and wait until it answers. The server stops when its stdin closes. */
async function startLocalServer(): Promise<void> {
  if (await serverUp()) return // left running by an earlier copy of the app
  const dir = LOCAL_SERVER_DIR as string
  const data = localDataDir()
  mkdirSync(data, { recursive: true })
  const logFd = openSync(join(data, 'server.log'), 'a')
  localServer = spawn(join(dir, 'python', 'python.exe'), [join(dir, 'app', 'run_local.py'), '--data', data], {
    cwd: join(dir, 'app'),
    stdio: ['pipe', logFd, logFd],
    windowsHide: true,
  })
  localServer.on('exit', () => (localServer = null))
  const splash = new BrowserWindow({ width: 460, height: 240, frame: false, resizable: false, show: true, backgroundColor: '#1C1F26' })
  void splash.loadURL(
    'data:text/html;charset=utf-8,' +
      encodeURIComponent(`<body style="margin:0;font:15px Segoe UI,sans-serif;color:#F5F1E8;background:#1C1F26;display:flex;
      flex-direction:column;justify-content:center;height:100vh;padding:0 36px;box-sizing:border-box">
      <div style="font-size:22px;font-weight:600;margin-bottom:10px">Ordexa ERP</div>
      <div>Starting Ordexa on this laptop…</div>
      <div style="opacity:.65;margin-top:8px;font-size:13px">The first start sets up the demo business. This takes up to a minute.</div></body>`),
  )
  try {
    const deadline = Date.now() + 240_000
    while (Date.now() < deadline) {
      if (await serverUp()) return
      if (!localServer) break // it exited: the log says why
      await new Promise((r) => setTimeout(r, 700))
    }
    dialog.showErrorBox('Ordexa could not start its server', `See the log: ${join(data, 'server.log')}`)
  } finally {
    splash.destroy()
  }
}

/** Close the server's stdin so it stops PostgreSQL cleanly; force it after 15 seconds. */
function stopLocalServer(): Promise<void> {
  const child = localServer
  if (!child) return Promise.resolve()
  return new Promise((resolve) => {
    const t = setTimeout(() => {
      child.kill()
      resolve()
    }, 15_000)
    child.once('exit', () => {
      clearTimeout(t)
      resolve()
    })
    child.stdin?.end()
  })
}

async function syncAndNotify(): Promise<void> {
  await client.syncNow()
  notifyState()
}

app.whenReady().then(async () => {
  if (LOCAL_MODE) await startLocalServer()
  client = new OrdexaClient(join(app.getPath('userData'), 'ordexa-local.db'), DEFAULT_SERVER)
  Menu.setApplicationMenu(null)

  handle('state', () => client.state())
  handle('activate', async (input: Parameters<OrdexaClient['activate']>[0]) => {
    const s = await client.activate(input)
    notifyState()
    return s
  })
  handle('signup.request', async (input: Record<string, string>) => ({
    ...(await apiRequest<Record<string, unknown>>({ baseUrl: checkServerUrl(CLOUD_URL), timeoutMs: 90_000 }, 'POST', '/api/v1/signup', input)),
    server_url: CLOUD_URL,
  }))
  handle('signup.status', async (id: string) => ({
    ...(await apiRequest<Record<string, unknown>>({ baseUrl: checkServerUrl(CLOUD_URL), timeoutMs: 90_000 }, 'GET', `/api/v1/signup/${encodeURIComponent(id)}`)),
    server_url: CLOUD_URL,
  }))
  handle('login', async (username: string, password: string) => {
    const user = await client.login(username, password)
    void syncAndNotify().then(autoBackup)
    return user
  })
  handle('logout', () => {
    client.logout()
    notifyState()
    return true
  })
  handle('products.search', (q: string) => (requireUser(), client.billing.searchProducts(q)))
  handle('products.batches', (productId: string) => (requireUser(), client.billing.batches(productId)))
  handle('customers.search', (q: string) => (requireUser(), client.billing.searchCustomers(q)))
  handle('invoice.create', (draft: DraftInvoice, confirmed: boolean) => {
    const res = client.createInvoice(draft, confirmed)
    if (res.ok) {
      notifyState()
      void syncAndNotify() // deliver immediately when online; stays queued when offline
    }
    return res
  })
  handle('receipt.create', (input: { customerId: string; amount: string; note?: string }) => {
    const r = client.recordReceipt(input)
    notifyState()
    void syncAndNotify()
    return r
  })
  handle('receipts.list', () => (requireUser(), client.billing.listReceipts(200)))
  handle('api.request', (method: 'GET' | 'POST' | 'PUT' | 'DELETE', path: string, body?: unknown) => client.request(method, path, body))
  handle('api.dataUrl', (path: string) => client.requestDataUrl(path))
  // Open a file from the server (e.g. a bill PDF) in the PC's own viewer: saved to a temp folder first.
  handle('api.openFile', async (path: string, name: string) => {
    const url = await client.requestDataUrl(path)
    const safe = (name || 'file').replace(/[^\w.\-]+/g, '_').slice(0, 80)
    const dir = join(app.getPath('temp'), 'ordexa-files')
    mkdirSync(dir, { recursive: true })
    const file = join(dir, safe)
    writeFileSync(file, Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'))
    const err = await shell.openPath(file)
    if (err) throw new Error(err)
    return file
  })
  handle('printers.list', async () => (win ? (await win.webContents.getPrintersAsync()).map((p) => p.name) : []))
  handle('printer.get', () => ({ name: client.store.getMeta('printer_name'), auto: client.store.getMeta('auto_print') === '1' }))
  handle('printer.set', (name: string | null, auto: boolean) => {
    client.store.setMeta('printer_name', name || null)
    client.store.setMeta('auto_print', auto ? '1' : '0')
    return true
  })
  // Silent printing to this PC's chosen receipt printer (thermal/dot-matrix); no dialog at the counter.
  handle('print.receipt', () => {
    const name = client.store.getMeta('printer_name')
    return new Promise<boolean>((resolve, reject) => {
      if (!win) return reject(new Error('no window'))
      win.webContents.print({ silent: Boolean(name), deviceName: name ?? undefined, printBackground: false, margins: { marginType: 'none' } }, (ok, reason) =>
        ok || reason === 'cancelled' ? resolve(ok) : reject(new Error(`Printing failed: ${reason}`)),
      )
    })
  })
  handle('backup.now', () => saveBackup())
  handle('backup.info', () => ({ last: client.store.getMeta('last_backup_at'), file: client.store.getMeta('last_backup_file'), dir: backupDir() }))
  handle('backup.open', () => shell.openPath(backupDir()))
  handle('invoices.list', () => (requireUser(), client.billing.listInvoices(200)))
  handle('sync.now', async () => {
    await syncAndNotify()
    return client.state().sync
  })

  createWindow()
  startingUp = false
  setInterval(() => void syncAndNotify(), SYNC_INTERVAL_MS)
})

app.on('second-instance', () => {
  if (win) {
    if (win.isMinimized()) win.restore()
    win.focus()
  }
})

app.on('window-all-closed', () => {
  if (startingUp) return
  client?.close()
  app.quit()
})

let stopping = false
app.on('will-quit', (e) => {
  if (!localServer || stopping) return
  e.preventDefault()
  stopping = true
  void stopLocalServer().then(() => app.exit(0))
})
