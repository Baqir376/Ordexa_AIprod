// Visual review of the website: the landing page (3D hero through the pinned scenes) and the /app workspace.
// Usage: node tests/smoke/site-review.mjs <base-url> <out-dir> [live]
//   live: the workspace is expected to reach a live Ordexa server (NEXT_PUBLIC_API_URL) and type a real order.
import { join } from 'node:path'

import { chromium } from 'playwright-core'

const [base, out, live] = process.argv.slice(2)
const browser = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--enable-gpu'] })
const errors = []

async function landing(name, viewport, mobile) {
  const page = await browser.newPage({ viewport, isMobile: mobile, hasTouch: mobile })
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`))
  page.on('console', (m) => m.type() === 'error' && errors.push(`${name} console: ${m.text()}`))
  await page.goto(base)
  const shot = (n) => page.screenshot({ path: join(out, `${name}-${n}.png`) })
  await page.waitForTimeout(3400)
  if (!mobile) await page.mouse.move(viewport.width * 0.7, viewport.height * 0.6, { steps: 8 })
  await page.waitForTimeout(1500); await shot('01-hero')
  const h = await page.evaluate(() => document.body.scrollHeight)
  let i = 0
  for (let y = Math.round(viewport.height * 0.5); y < h; y += Math.round(viewport.height * 0.7)) {
    await page.evaluate((y) => window.scrollTo(0, y), y)
    await page.waitForTimeout(900)
    if (!mobile) await page.mouse.move(viewport.width * (0.3 + (i % 3) * 0.2), viewport.height * 0.55, { steps: 6 })
    await page.waitForTimeout(500)
    await shot(`10-${String(i++).padStart(2, '0')}`)
  }
  console.log(name, 'height', h, 'overflow', await page.evaluate(() => document.documentElement.scrollWidth - innerWidth))
  await page.close()
}

async function workspace(name, viewport, mobile) {
  const page = await browser.newPage({ viewport, isMobile: mobile, hasTouch: mobile })
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`))
  await page.goto(base + 'app/')
  const shot = (n) => page.screenshot({ path: join(out, `${name}-${n}.png`), fullPage: mobile })
  await page.waitForTimeout(1500); await shot('01-guide')
  for (let k = 0; k < 3; k++) await page.getByRole('button', { name: /^(Next|Start)$/ }).click()
  if (live) {
    await page.getByText(/Live AI/).waitFor({ timeout: 90_000 })
    await page.getByRole('button', { name: 'Type' }).click()
    await page.locator('textarea').fill('bhai 4 dabbe panadol extra aur 2 botal calpol, 3 patte risek 20mg bhi')
    await page.getByRole('button', { name: /Send on WhatsApp/ }).click()
    await page.waitForTimeout(1200); await shot('02-reading')
    await page.getByText(/done in/).waitFor({ timeout: 120_000 })
  } else {
    await page.getByRole('button', { name: /street noise/ }).click()
    await page.waitForTimeout(1200); await shot('02-reading')
    await page.waitForTimeout(2600)
  }
  await page.waitForTimeout(1500); await shot('03-draft')
  // answer each unclear line with its first option, as the shop would
  for (let k = 0; k < 6; k++) {
    const open = page.locator('div.rounded-xl', { has: page.getByText('Which one?', { exact: true }) }).last()
    if (!(await open.count())) break
    await open.locator('button[data-cursor="Pick"]').first().click()
    await page.waitForTimeout(400)
  }
  const approve = page.getByRole('button', { name: 'Approve & bill' })
  if (await approve.isEnabled()) {
    await approve.click()
    await page.waitForTimeout(500); await shot('04-approved')
  }
  await page.close()
}

await landing('desk', { width: 1440, height: 900 }, false)
await workspace('app-desk', { width: 1440, height: 900 }, false)
await landing('phone', { width: 390, height: 844 }, true)
await workspace('app-phone', { width: 390, height: 844 }, true)
await browser.close()
console.log(errors.length ? errors.join('\n') : 'no errors')
