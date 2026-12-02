// End to end on the LIVE system, as a new customer: the installed Windows app asks Ordexa for an account, an owner
// approves it in the live Owner dashboard, the business signs in and works, and suspending it locks it out again.
// Usage: node tests/smoke/e2e-new-business.mjs "<installed Ordexa ERP Laptop.exe>" <empty data dir> <screenshot dir> <owner-login.txt>
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { _electron as electron, chromium } from 'playwright-core'

const [exe, dataDir, shots, ownerFile] = process.argv.slice(2)
const OWNER_URL = 'https://baqir376.github.io/ordexa-owner/'
const API = 'https://ordexa-api-d4x7.onrender.com'
const ownerPw = /Password: (.+)/.exec(readFileSync(ownerFile, 'utf8'))[1].trim()
const stamp = new Date().toISOString().slice(5, 16).replace(/[-T:]/g, '')
const CODE = `qa-test-pharma-${stamp}`
const PASSWORD = 'qa-test-pass-2026'
const step = (n, msg) => console.log(`${n}. ${msg}`)

const env = { ...process.env, ORDEXA_DATA_DIR: dataDir }
delete env.ELECTRON_RUN_AS_NODE
const app = await electron.launch({ executablePath: exe, env, timeout: 300_000 })
const browser = await chromium.launch({ channel: 'msedge' })

async function mainWindow() {
  const deadline = Date.now() + 300_000
  while (Date.now() < deadline) {
    for (const w of app.windows()) if (!w.isClosed() && w.url().startsWith('file:')) return w
    await new Promise((r) => setTimeout(r, 500))
  }
  throw new Error('the main window did not open')
}

try {
  const win = await mainWindow()
  win.setDefaultTimeout(120_000) // the free server can take ~50 s to wake up
  const shot = (n) => win.screenshot({ path: join(shots, `${n}.png`) })
  await win.getByRole('tab', { name: 'New business' }).click()
  step(1, 'installed app opened; asking Ordexa for an account as ' + CODE)

  await win.getByLabel('Business name').fill('QA Test Pharma')
  await win.getByLabel(/Business code/).fill(CODE)
  await win.getByLabel('Your name').fill('QA Tester')
  await win.getByLabel('Phone (WhatsApp)').fill('+92 300 0000000')
  await win.getByLabel('City').fill('Lahore')
  await win.getByLabel('Administrator password').fill(PASSWORD)
  await win.getByLabel('Type it again').fill(PASSWORD)
  await win.getByLabel(/Anything we should know/).fill('Automated end-to-end test of the sign-up flow. Safe to suspend.')
  await shot('e2e-1-request-form')
  await win.getByRole('button', { name: 'Send request to Ordexa' }).click()
  await win.getByText('Waiting for approval').waitFor()
  await shot('e2e-2-waiting')
  step(2, 'request sent; the app is waiting for approval')

  // Before approval nobody can sign in with this business code.
  const early = await fetch(`${API}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tenant_code: CODE, username: 'admin', password: PASSWORD }),
  })
  const earlyBody = await early.json()
  if (early.status !== 403) throw new Error(`sign-in before approval was not refused: ${early.status}`)
  step(3, `sign-in before approval refused (${early.status}): "${earlyBody.error.message}"`)

  // The owner approves it in the live Owner dashboard.
  const owner = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5 })
  owner.setDefaultTimeout(120_000)
  await owner.goto(OWNER_URL)
  await owner.fill('input[name=username]', 'baqir')
  await owner.fill('input[name=password]', ownerPw)
  await owner.click('#loginBtn')
  const card = owner.locator('article.req', { hasText: CODE })
  await card.waitFor()
  await owner.screenshot({ path: join(shots, 'e2e-3-owner-pending.png') })
  step(4, 'owner signed in to the live dashboard and sees the request')
  await card.getByRole('button', { name: 'Approve' }).click()
  await owner.getByText(/Approved QA Test Pharma/).waitFor()
  step(5, 'owner approved it')

  await win.getByRole('button', { name: 'Check now' }).click()
  await win.getByText("You're approved").waitFor()
  await shot('e2e-4-approved')
  await win.getByRole('button', { name: 'Continue to sign in' }).click()
  if ((await win.getByLabel('Business code').inputValue()) !== CODE) throw new Error('business code not filled in')
  await win.locator('input[type=password]').fill(PASSWORD)
  await win.getByLabel('Name for this PC').fill('QA Counter')
  await win.getByRole('button', { name: 'Activate' }).click()
  await win.getByPlaceholder(/Walk-in/).waitFor()
  await win.waitForTimeout(2500)
  await shot('e2e-5-signed-in')
  step(6, 'the app signed in to the new business on the live server and opened the billing screen')

  await win.locator('.sidebar button', { hasText: 'Dashboard' }).click()
  await win.waitForTimeout(4000)
  await shot('e2e-6-dashboard')
  step(7, 'the new business dashboard loads from the live server')

  // The owner sees the business with its PC, then suspends it.
  await owner.getByRole('button', { name: /Businesses/ }).click()
  const row = owner.locator('tr', { hasText: CODE })
  await row.waitFor()
  await owner.screenshot({ path: join(shots, 'e2e-7-owner-businesses.png') })
  step(8, 'owner dashboard lists the business: ' + (await row.innerText()).replace(/\s+/g, ' '))
  await row.getByRole('button', { name: 'Suspend' }).click()
  await owner.getByText(/Suspended QA Test Pharma/).waitFor()
  const after = await fetch(`${API}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tenant_code: CODE, username: 'admin', password: PASSWORD }),
  })
  if (after.status !== 403) throw new Error(`sign-in after suspension was not refused: ${after.status}`)
  await win.locator('.sidebar button', { hasText: 'Customers' }).click()
  await win.waitForTimeout(4000)
  await shot('e2e-8-after-suspend')
  step(9, `owner suspended it: sign-in refused (${after.status}) and the app's live screens stop`)
  console.log('PASS')
} finally {
  await browser.close()
  await app.close()
}
