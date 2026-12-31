/**
 * First-load language switch. Fresh storage, then the first switch in both directions,
 * on /, /method, and office detail pages. Phone widths tap the language chip.
 *
 *   BASE=http://127.0.0.1:4173 node scripts/lang-switch.mjs
 *
 * Needs the playwright dev dependency and a Chrome binary (CHROME, default /usr/local/bin/google-chrome).
 */
import { chromium } from 'playwright'

const BASE = process.env.BASE || 'http://127.0.0.1:4173'
const chrome = process.env.CHROME || '/usr/local/bin/google-chrome'
const routes = ['/', '/method', '/map']

const browser = await chromium.launch({ executablePath: chrome, args: ['--no-sandbox'] })
let failed = 0

async function detailRoute() {
  const res = await fetch(BASE + '/registry/nrb')
  const html = await res.text()
  return res.ok && html.includes('Nepal Rastra Bank') && !html.includes('location.replace') ? '/registry/nrb' : null
}

const detail = await detailRoute()
if (!detail) {
  console.log('FAIL detail route /registry/nrb is missing')
  await browser.close()
  process.exit(1)
}
routes.push(detail, '/registry/dotm')

async function stateOf(page) {
  return page.evaluate(() => {
    const root = document.getElementById('root')
    const style = root ? getComputedStyle(root) : null
    return {
      lang: document.documentElement.lang,
      hidden: !root || style.visibility === 'hidden' || style.display === 'none',
      text: (document.body.innerText || '').replace(/\s+/g, ' ').trim(),
      prerendered: root?.hasAttribute('data-prerendered') ?? false,
    }
  })
}

async function switchTo(page, lang, phone) {
  if (phone) await page.locator('.lang-switch').tap()
  else await page.locator(`.lang-opt[lang="${lang}"]`).click()
  await page.waitForTimeout(400)
}

for (const route of routes) {
  for (const width of [320, 390, 1440]) {
    const phone = width <= 760
    for (const direction of ['en-ne', 'ne-en']) {
      const context = await browser.newContext({
        viewport: { width, height: phone ? 844 : 900 },
        isMobile: phone,
        hasTouch: phone,
      })
      const page = await context.newPage()
      const errors = []
      page.on('pageerror', (err) => errors.push(err.stack || err.message))
      page.on('console', (msg) => {
        if (msg.type() !== 'error') return
        // `vite preview` has no Worker, so the submissions API 404s. That is unrelated to language switching.
        if (/\/api\/submissions/.test(msg.text()) || /status of 404/.test(msg.text())) return
        errors.push(msg.text())
      })
      page.on('response', (res) => {
        if (res.status() >= 400 && !res.url().includes('/api/')) errors.push(`${res.status()} ${res.url()}`)
      })

      await page.goto(BASE + route, { waitUntil: 'networkidle' })
      await page.evaluate(() => localStorage.clear())
      await page.reload({ waitUntil: 'networkidle' })
      await page.waitForTimeout(500)

      // A fresh visit starts in English. NE→EN first stores Nepali, reloads, then switches back.
      if (direction === 'ne-en') {
        await page.evaluate(() => localStorage.setItem('nr:lang', JSON.stringify('ne')))
        await page.reload({ waitUntil: 'networkidle' })
        await page.waitForTimeout(500)
      }

      const order = direction === 'en-ne' ? ['ne', 'en'] : ['en']
      for (const lang of order) {
        await switchTo(page, lang, phone)
        const state = await stateOf(page)
        const path = new URL(page.url()).pathname.replace(/\/+$/, '') || '/'
        const expectPath = lang === 'ne' ? (route === '/' ? '/ne' : `/ne${route}`) : route
        const marker = lang === 'ne' ? /दर्ता|नेपाली|खोज|विधि|कार्यालय|सेवा|पृष्ठ/ : /Registry|Search|Method|office|service|Nepal|Page/i
        const bad =
          errors.length > 0 ||
          state.hidden ||
          state.text.length < 40 ||
          state.lang !== lang ||
          state.prerendered ||
          path !== expectPath ||
          !marker.test(state.text)
        if (bad) {
          failed++
          console.log('FAIL', route, width, direction, '->', lang, JSON.stringify({ ...state, text: state.text.slice(0, 90) }))
          for (const err of errors) console.log(err)
        } else {
          console.log('ok', route, width, direction, '->', lang)
        }
      }
      await context.close()
    }
  }
}

await browser.close()
if (failed) {
  console.log(`FAILED ${failed}`)
  process.exit(1)
}
console.log('PASSED')
