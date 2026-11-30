// Laptop edition smoke test: the INSTALLED app starts its own server, activates with the pre-filled demo business,
// bills with the keyboard, and stops the server (Python + PostgreSQL) when it closes.
// Usage: node tests/smoke/laptop-smoke.mjs "<path to Ordexa ERP Laptop.exe>" <data-dir> <screenshot-dir>
import { execSync } from 'node:child_process'
import { join } from 'node:path'

import { _electron as electron } from 'playwright-core'

const [exe, dataDir, shots = '.'] = process.argv.slice(2)
const env = { ...process.env, ORDEXA_DATA_DIR: dataDir }
delete env.ELECTRON_RUN_AS_NODE
const t0 = Date.now()
const app = await electron.launch({ executablePath: exe, env, timeout: 300_000 })

// The first window is the "Starting Ordexa" splash; the main window opens once the server answers.
async function mainWindow() {
  const deadline = Date.now() + 300_000
  while (Date.now() < deadline) {
    for (const w of app.windows()) if (!w.isClosed() && w.url().startsWith('file:')) return w
    await new Promise((r) => setTimeout(r, 500))
  }
  throw new Error('the main window did not open')
}
const page = await mainWindow()
page.setDefaultTimeout(30_000)
const shot = (name) => page.screenshot({ path: join(shots, `${name}.png`) })
const fail = (msg) => {
  throw new Error(msg)
}

try {
  const code = page.getByPlaceholder('e.g. ali-chemist')
  await code.waitFor()
  console.log(`main window after ${((Date.now() - t0) / 1000).toFixed(1)} s`)
  if ((await code.inputValue()) !== 'demo') fail('business code is not pre-filled')
  if (!(await page.getByText('Laptop edition').isVisible())) fail('laptop edition note missing')
  await shot('laptop-1-activate')
  await page.getByRole('button', { name: 'Activate' }).click()
  await page.getByPlaceholder(/Walk-in/).waitFor()
  await page.keyboard.press('F4')
  await page.keyboard.type('101')
  await page.waitForTimeout(300)
  await page.keyboard.press('Enter')
  for (const [q, qty] of [['panadol 500', '3'], ['augmentin 625', '2']]) {
    await page.keyboard.press('F2')
    await page.keyboard.type(q)
    await page.waitForTimeout(400)
    await page.keyboard.press('Enter')
    await page.keyboard.type(qty)
    await page.keyboard.press('Enter')
  }
  await shot('laptop-2-bill')
  await page.keyboard.press('F9')
  await page.waitForTimeout(1500)
  await shot('laptop-3-saved')
  console.log('activated and billed on the bundled server')
} finally {
  await app.close()
}

// The app closes the server's stdin; Python stops PostgreSQL. Give it a few seconds, then check nothing is left.
await new Promise((r) => setTimeout(r, 6000))
const left = execSync('tasklist').toString().split('\n').filter((l) => /^(postgres|python)\.exe/i.test(l))
console.log(left.length ? `STILL RUNNING:\n${left.join('\n')}` : 'server and database stopped')
process.exit(left.length ? 1 : 0)
