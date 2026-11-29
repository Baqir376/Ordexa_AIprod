// Records a 2-3 minute product demo video with captions (backup for live demos).
// Usage: node tests/smoke/demo-video.mjs <business-code> <admin-password> <voice.ogg> <photo.png> <video-dir>
// Needs the API running with a Groq key and a clean demo business (shops 102, 104, 105 seeded).
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { _electron as electron } from 'playwright-core'

const [code, password, voice, photo, dir = '.'] = process.argv.slice(2)
const env = { ...process.env, ORDEXA_DATA_DIR: mkdtempSync(join(tmpdir(), 'ordexa-video-')) }
delete env.ELECTRON_RUN_AS_NODE
const size = { width: 1440, height: 900 }
const app = await electron.launch({ args: ['.'], env, recordVideo: { dir, size } })
const page = await app.firstWindow()
await page.setViewportSize(size)
page.setDefaultTimeout(60_000)
page.on('dialog', (d) => void d.accept())
const wait = (ms) => page.waitForTimeout(ms)
const nav = async (label) => { await page.locator('.sidebar button', { hasText: label }).click(); await wait(1200) }

async function cap(text) {
  await page.evaluate((t) => {
    let d = document.getElementById('demo-cap')
    if (!d) {
      d = document.createElement('div')
      d.id = 'demo-cap'
      Object.assign(d.style, {
        position: 'fixed', left: '50%', bottom: '28px', transform: 'translateX(-50%)', zIndex: '99999', maxWidth: '78%',
        background: 'rgba(23,21,58,.93)', color: '#fff', padding: '13px 24px', borderRadius: '14px', textAlign: 'center',
        font: '600 19px "Segoe UI", system-ui, sans-serif', lineHeight: '1.35', boxShadow: '0 12px 34px rgba(0,0,0,.35)',
        pointerEvents: 'none', transition: 'opacity .3s',
      })
      document.body.appendChild(d)
    }
    d.textContent = t
    d.style.opacity = t ? '1' : '0'
  }, text)
}

async function shop(phone, shopCode) {
  await idle()
  await page.getByLabel("Shop's phone").fill(phone)
  await page.getByRole('button', { name: 'Load chat' }).click()
  await wait(600)
  for (const m of ['hi', '1', shopCode]) await say(m, 0)
}
async function idle() {
  // the chat is busy while the server reads a voice note or photo (can take a minute on the free AI tier)
  await page.waitForFunction(() => !document.querySelector('.file-btn input[type=file]')?.disabled, null, { timeout: 180_000 })
}
async function say(text, delay = 28) {
  await idle()
  const box = page.getByPlaceholder(/Type as the shop/)
  if (delay) await box.pressSequentially(text, { delay })
  else await box.fill(text)
  await page.getByRole('button', { name: 'Send', exact: true }).click()
  await wait(900)
}
async function waitReply(re) {
  await idle()
  for (let i = 0; i < 60; i++) {
    await page.getByRole('button', { name: 'Load chat' }).click()
    if (await page.getByText(re).last().isVisible().catch(() => false)) return
    await wait(1500)
  }
}
async function openOrder(shopName) {
  const card = page.locator('.order-card', { hasText: shopName }).first()
  for (let i = 0; i < 40 && !(await card.isVisible().catch(() => false)); i++) await wait(1500)
  await card.click()
  await wait(1800)
}

try {
  await cap('Ordexa: an ERP for Pakistani medicine distributors, with an AI desk that turns WhatsApp orders into bills')
  await page.getByPlaceholder('e.g. ali-chemist').pressSequentially(code, { delay: 60 })
  await page.locator('input[type=password]').pressSequentially(password, { delay: 40 })
  await page.getByLabel('Name for this PC').fill('Order desk PC')
  await wait(1500)
  await page.getByRole('button', { name: 'Activate' }).click()
  await page.getByPlaceholder(/Walk-in/).waitFor()
  await cap('A full distributor ERP: counter billing that works offline, stock with batches and expiry, ledgers and reports')
  await wait(4500)
  await nav('Dashboard')
  await wait(3500)
  await nav('Products & stock')
  await cap('The distributor\'s own catalogue: 852 medicines, prices and stock')
  await wait(4000)

  // 1. Roman Urdu text order
  await nav('WhatsApp sign-ups')
  await page.getByRole('button', { name: 'Test chat (simulator)' }).click()
  await cap('A chemist shop orders on WhatsApp. For this demo we use the built-in WhatsApp simulator.')
  await shop('+923001110102', '102')
  await wait(1500)
  await cap('Shifa Pharmacy types its order in Roman Urdu, as shops really do')
  await say('bhai 10 dabbe Augmentin 625 aur 5 patte Risek 20mg bhej do, 3 botal Gaviscon bhi')
  await cap('The AI reads it, matches the distributor\'s catalogue, and asks the shop when a name could mean two products')
  await waitReply(/konsa chahiye|Which one/)
  await wait(5000)
  await cap('The shop answers in the chat, and the order updates')
  await say('1', 120)
  await waitReply(/update ho gaya/)
  await wait(3500)

  // 2. Urdu voice note from a noisy street
  await cap('Fazal Din Medicos sends an Urdu voice note, recorded with street noise')
  await shop('+923001110105', '105')
  await page.locator('.file-btn input[type=file]').setInputFiles(voice)
  await waitReply(/voice message mil gaya|voice/i)
  await wait(3000)

  // 3. Photo of a handwritten list
  await cap('City Care Pharmacy sends a photo of a handwritten order list')
  await shop('+923001110104', '104')
  await page.locator('.file-btn input[type=file]').setInputFiles(photo)
  await waitReply(/photo|tasveer|list/i)
  await wait(3000)

  // 4. The order desk
  await nav('WhatsApp orders')
  await cap('On the order desk, every message is now a draft bill')
  await wait(3500)
  await openOrder('Shifa')
  await cap('Prices and stock come from the ERP, never from the AI. Staff check the draft...')
  await wait(5000)
  await cap('...and one click creates the bill, moves stock and the ledger, and sends the bill PDF to the shop on WhatsApp')
  await page.getByRole('button', { name: /Approve & bill/ }).click()
  await wait(5500)

  await openOrder('Fazal Din')
  await cap('Voice note: noise removed, what was heard (Urdu shown right to left), and which products it sounds like')
  await wait(6500)
  await page.locator('.od-main, .order-detail, main').first().evaluate((el) => el.scrollBy({ top: 420, behavior: 'smooth' })).catch(() => {})
  await cap('Look-alike medicines are never guessed. Staff pick the right one with one click.')
  await wait(2500)
  for (const name of ['Augmentin 625mg Tablets', 'Risek 20mg Capsules']) {
    const b = page.locator('button.choice', { hasText: name }).first()
    if (await b.isVisible().catch(() => false)) { await b.click(); await wait(2200) }
  }
  await wait(2000)
  const approve = page.getByRole('button', { name: /Approve & bill/ })
  if (await approve.isEnabled().catch(() => false)) {
    await cap('Approved: the bill is made and sent')
    await approve.click()
    await wait(4500)
  }

  await openOrder('City Care')
  await cap('Photo order: the picture sits next to the lines, to compare before approving')
  await wait(7000)

  await nav('Bills & receipts')
  await page.getByRole('button', { name: /All bills \(server\)/ }).click().catch(() => {})
  await wait(1500)
  await cap('Every bill was approved by a person. The AI only proposes: it cannot change prices, stock or credit.')
  await wait(6000)
  await cap('Ordexa: WhatsApp orders to bills, in Urdu, Roman Urdu and English')
  await wait(4000)
  console.log('DEMO VIDEO OK')
} catch (e) {
  console.error('DEMO VIDEO FAILED', e)
  process.exitCode = 1
} finally {
  await app.close()
}
