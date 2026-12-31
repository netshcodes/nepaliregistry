import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import source from '../../src/data/mapSource.json' with { type: 'json' }

const base = process.env.BASE || 'http://127.0.0.1:4173'
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/local/bin/google-chrome' })

try {
  for (const width of [1440, 1024, 768, 390, 320]) {
    const phone = width <= 640
    const page = await browser.newPage({
      viewport: { width, height: 880 }, hasTouch: phone, isMobile: phone,
      colorScheme: width === 390 || width === 1024 ? 'dark' : 'light',
      reducedMotion: 'reduce',
    })
    const errors = []
    page.setDefaultTimeout(6000)
    page.on('pageerror', error => errors.push(error.message))
    const click = locator => phone ? locator.tap() : locator.click()
    const select = (index, value) => page.locator('.map-lookup select').nth(index).selectOption(value)
    const checkWidth = async () => assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth))
    await page.goto(base)
    await click(page.locator(phone ? '.mobile-map' : '.header-map'))
    await page.waitForSelector('.map-region')
    await checkWidth()
    const search = page.locator('.map-search input')
    await search.fill(source.edition)
    assert.equal(await page.locator('.map-edition a').getAttribute('href'), source.url)
    await search.fill('काठमाडौं वडा १७')
    assert.equal(await page.locator('.map-list a').first().getAttribute('href'), '#3060817')
    await search.fill('Kirtipur-17')
    assert.equal(await page.locator('.map-list a').count(), 0)
    await search.fill('')

    // Hit real paths at the interior points used for labels, even for concave regions.
    for (const [id, name] of [['3', 'Bagmati'], ['306', 'Kathmandu'], ['30609', 'Kirtipur'], ['3060909', 'Ward 9']]) {
      const region = page.locator('.map-region').filter({ has: page.locator('title', { hasText: name }) }).first()
      const label = region.locator('text:visible')
      await label.scrollIntoViewIfNeeded()
      const { x, y, width: w, height: h } = await label.boundingBox()
      if (phone) await page.touchscreen.tap(x + w / 2, y + h / 2)
      else await page.mouse.click(x + w / 2, y + h / 2)
      await page.waitForURL('**/map#' + id)
    }
    await page.waitForSelector('.map-reverse')
    assert.match(await page.locator('.map-reverse').innerText(), /Kirtipur N.P./)
    assert.equal(await page.locator('.map-site').getAttribute('href'), 'https://kirtipurmun.gov.np/')
    await click(page.getByRole('button', { name: 'Zoom in' }))
    await click(page.getByRole('button', { name: 'Reset view' }))
    await click(page.locator('.map-mode a').last())
    await select(1, 'Kathmandu')
    await select(2, 'Kirtipur N.P.')
    await select(3, '17')
    await page.waitForSelector('.map-results a[href="#3060909"]')
    // Mock clipboard access so the browser test preserves the user's clipboard.
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: {
      writeText: async text => { window.copied = text },
    } }))
    await click(page.locator('.map-copy button'))
    assert.equal(await page.evaluate(() => window.copied),
      'Ward 9, Kirtipur Municipality, Kathmandu, Bagmati, Nepal\nNepali Registry · https://nepaliregistry.com/map#3060909')
    await checkWidth()
    await page.reload()
    await page.waitForSelector('.map-results a[href="#3060909"]')
    await select(0, '2014')
    await select(1, 'Parsa')
    await select(2, 'Hariharpur VDC')
    await select(3, '1')
    await page.waitForSelector('.map-results a[href="#2081103"]')
    assert.equal(await page.locator('.map-results .map-site').count(), 2)
    await click(page.locator('.map-results a[href="#2081003"]'))
    await page.waitForSelector('.map-wards')
    await page.goBack()
    await page.waitForSelector('.map-results a[href="#2081103"]')
    await click(page.locator('.map-mode a').first())
    await page.locator('.map-search input').fill('काठमाडौँ')
    await click(page.locator('.map-list a[href="#30608"]'))
    await click(page.locator('.map-wards a[href="#3060817"]'))
    await click(page.locator(phone ? '.lang-switch' : '.lang-opt[lang="ne"]'))
    await page.waitForURL('**/ne/map#3060817')
    await page.waitForSelector('.map-reverse')
    await checkWidth()
    assert.deepEqual(errors, [])
    console.log('Passed map navigation at', width)
    await page.close()
  }
} finally {
  await browser.close()
}
