// The "New business" flow of the Windows app: ask for an account, wait, get approved, sign in.
// Needs an Ordexa API (ORDEXA_CLOUD_URL) and an owner token in OWNER_TOKEN to approve. Usage:
//   ORDEXA_CLOUD_URL=http://127.0.0.1:8765 OWNER_TOKEN=... node tests/smoke/access-request.mjs <screenshot-dir>
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { _electron as electron } from 'playwright-core'

const [shots = '.'] = process.argv.slice(2)
const env = { ...process.env, ORDEXA_DATA_DIR: mkdtempSync(join(tmpdir(), 'ordexa-access-')) }
delete env.ELECTRON_RUN_AS_NODE
const app = await electron.launch({ args: ['.'], env })
const page = await app.firstWindow()
page.setDefaultTimeout(30_000)
const shot = (n) => page.screenshot({ path: join(shots, `${n}.png`) })
const code = `test-pharma-${Date.now() % 100000}`
try {
  await page.getByRole('tab', { name: 'New business' }).click()
  await page.getByLabel('Business name').fill('Test Pharma Distributors')
  await page.getByLabel(/Business code/).fill(code)
  await page.getByLabel('Your name').fill('Test Owner')
  await page.getByLabel('Phone (WhatsApp)').fill('+92 300 7654321')
  await page.getByLabel('City').fill('Karachi')
  await page.getByLabel('Administrator password').fill('test-pass-123')
  await page.getByLabel('Type it again').fill('test-pass-123')
  await shot('access-1-form')
  await page.getByRole('button', { name: 'Send request to Ordexa' }).click()
  await page.getByText('Waiting for approval').waitFor()
  await shot('access-2-waiting')
  // the owner approves in the Owner dashboard (here: through its API)
  const api = process.env.ORDEXA_CLOUD_URL
  const h = { Authorization: `Bearer ${process.env.OWNER_TOKEN}`, 'Content-Type': 'application/json' }
  const reqs = await (await fetch(`${api}/api/v1/owner/requests?status=pending`, { headers: h })).json()
  const mine = reqs.find((r) => r.business_code === code)
  await fetch(`${api}/api/v1/owner/requests/${mine.id}/approve`, { method: 'POST', headers: h, body: '{}' })
  await page.getByRole('button', { name: 'Check now' }).click()
  await page.getByText("You're approved").waitFor()
  await shot('access-3-approved')
  await page.getByRole('button', { name: 'Continue to sign in' }).click()
  await page.locator('input[type=password]').fill('test-pass-123')
  await page.getByRole('button', { name: 'Activate' }).click()
  await page.getByPlaceholder(/Walk-in/).waitFor()
  await shot('access-4-signed-in')
  console.log('ok: asked, approved, signed in as', code)
} finally {
  await app.close()
}
