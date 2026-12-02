// Product screenshots of the real Ordexa desktop app (for the website and submission forms).
// Needs a running Ordexa server on 127.0.0.1:47800 with the demo business and some WhatsApp orders in it.
// Usage: node tests/smoke/app-shots.mjs <out-dir>
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { _electron as electron } from 'playwright-core'

const [out = '.'] = process.argv.slice(2)
const env = { ...process.env, ORDEXA_DATA_DIR: mkdtempSync(join(tmpdir(), 'ordexa-shots-')) }
delete env.ELECTRON_RUN_AS_NODE
const app = await electron.launch({ args: ['.'], env })
const page = await app.firstWindow()
await app.evaluate(({ BrowserWindow }) => {
  const w = BrowserWindow.getAllWindows()[0]
  w.setSize(1600, 1000)
  w.center()
})
page.setDefaultTimeout(20_000)
const shot = async (name) => {
  await page.waitForTimeout(900)
  await page.screenshot({ path: join(out, `${name}.png`) })
}
const nav = (label) => page.locator('.sidebar button', { hasText: label }).click()

try {
  const code = page.getByPlaceholder('e.g. ali-chemist')
  await code.fill('demo')
  await page.locator('input[type=password]').fill('judge-demo-2026')
  await page.getByLabel('Name for this PC').fill('Order desk')
  await page.getByRole('button', { name: 'Activate' }).click()
  await page.getByPlaceholder(/Walk-in/).waitFor()

  await nav('WhatsApp orders')
  await page.waitForTimeout(2500)
  await shot('app-orders')

  // the street-noise voice note (City Care Pharmacy)
  await page.getByText('City Care Pharmacy').first().click()
  await page.waitForTimeout(2000)
  await shot('app-voice-order')

  // the photo order (Al-Rehman Chemist)
  await page.getByText('Al-Rehman Chemist').first().click()
  await page.waitForTimeout(2000)
  await shot('app-photo-order')

  // Madina's Roman Urdu order: answer which Risek, approve into a bill
  await page.getByText('Madina Medical Store').first().click()
  await page.waitForTimeout(1500)
  const pick = page.getByRole('button', { name: /RISEK SACHET 20MG/ }).first()
  if (await pick.count()) await pick.click()
  await page.waitForTimeout(800)
  await shot('app-ready')
  // approve the two ready orders into real bills
  for (const shop of ['Madina Medical Store', 'Shifa Pharmacy']) {
    await page.getByText(shop).first().click()
    await page.waitForTimeout(1200)
    const approve = page.getByRole('button', { name: /Approve & bill/ }).first()
    await approve.scrollIntoViewIfNeeded()
    if (await approve.isEnabled()) {
      await approve.click()
      await page.waitForTimeout(1200)
      const confirm = page.getByRole('button', { name: /^(Approve|Yes|Confirm)/ }).last()
      if (await page.getByRole('dialog').count()) await confirm.click()
      await page.waitForTimeout(2500)
    }
  }
  await shot('app-approved')

  await nav('Dashboard')
  await page.waitForTimeout(3000)
  await shot('app-dashboard')
  console.log('screenshots saved to', out)
} finally {
  await app.close()
}
