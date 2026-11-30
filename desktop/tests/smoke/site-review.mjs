// Visual review of the landing page: screenshots through the intro, the hero loop and each section, desktop + phone.
// Usage: node tests/smoke/site-review.mjs <url> <out-dir>
import { join } from 'node:path'

import { chromium } from 'playwright-core'

const [url, out] = process.argv.slice(2)
const browser = await chromium.launch({ channel: 'msedge' })
const errors = []

async function run(name, viewport, mobile) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile })
  page.on('console', (m) => m.type() === 'error' && errors.push(`${name}: ${m.text()}`))
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`))
  await page.goto(url)
  const shot = (n) => page.screenshot({ path: join(out, `${name}-${n}.png`) })
  await page.waitForTimeout(500); await shot('00-intro-draw')
  await page.waitForTimeout(1500); await shot('01-intro-split')
  await page.waitForTimeout(1500); await shot('02-hero')
  await page.waitForTimeout(3500); await shot('03-hero-lines')
  await page.waitForTimeout(3600); await shot('04-hero-asked')
  await page.waitForTimeout(3000); await shot('05-hero-approved')
  const sections = ['#how', '#try', '#evidence', '#download']
  // walk the page in screen-sized steps so scroll-linked animations run
  const h = await page.evaluate(() => document.body.scrollHeight)
  let i = 0
  for (let y = viewport.height; y < h; y += Math.round(viewport.height * 0.9)) {
    await page.evaluate((y) => window.scrollTo(0, y), y)
    await page.waitForTimeout(1400)
    await shot(`10-scroll-${String(i++).padStart(2, '0')}`)
  }
  // interactive demo: pick the street-noise voice note, answer both questions, approve
  await page.evaluate(() => document.querySelector('#try').scrollIntoView())
  await page.waitForTimeout(600)
  await page.getByRole('button', { name: /street noise/ }).click()
  await page.waitForTimeout(3800)
  await page.evaluate(() => document.querySelector('#try').scrollIntoView())
  await page.waitForTimeout(500); await shot('20-try-voice')
  await page.getByRole('button', { name: /CONCOR 5MG/ }).click()
  await page.getByRole('button', { name: /LOPRIN 75MG/ }).click()
  await page.waitForTimeout(800)
  await page.getByRole('button', { name: 'Approve & bill' }).click()
  await page.waitForTimeout(1200); await shot('21-try-approved')
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  console.log(name, 'height', h, 'horizontal overflow px', overflow)
  await page.close()
}

await run('desk', { width: 1440, height: 900 }, false)
await run('phone', { width: 390, height: 844 }, true)
await browser.close()
console.log(errors.length ? errors.join('\n') : 'no console errors')
