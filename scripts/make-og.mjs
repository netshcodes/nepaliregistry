/**
 * Renders public/og.png (1200×630) for Open Graph and Twitter cards.
 * Uses the installed Chrome binary and the site logo.
 */
import { createServer } from 'node:http'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { chromium } from 'playwright'

const root = resolve(import.meta.dirname, '..')
const logo = readFileSync(resolve(root, 'public/logo.webp')).toString('base64')
const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <style>
      @font-face { font-family: 'Noto Sans Devanagari'; src: local('Noto Sans Devanagari'); }
      html, body { margin: 0; width: 1200px; height: 630px; }
      body {
        display: flex; align-items: center; gap: 56px;
        padding: 72px 80px; box-sizing: border-box;
        background: radial-gradient(1200px 630px at 12% 20%, #123a7a 0%, #071428 48%, #050b16 100%);
        color: #f5f7fa; font-family: 'Noto Sans Devanagari', 'Helvetica Neue', Arial, sans-serif;
      }
      img { width: 168px; height: 168px; border-radius: 36px; }
      h1 { margin: 0 0 18px; font-size: 64px; letter-spacing: -0.03em; font-weight: 650; }
      p { margin: 0; font-size: 30px; line-height: 1.35; color: rgb(245 247 250 / 0.82); max-width: 760px; }
      .ne { margin-top: 16px; font-size: 28px; color: rgb(245 247 250 / 0.7); }
      .url { margin-top: 28px; font-size: 22px; letter-spacing: 0.04em; color: #9db7e8; }
    </style>
  </head>
  <body>
    <img src="data:image/webp;base64,${logo}" alt="" />
    <div>
      <h1>Nepali Registry</h1>
      <p>Every official Government of Nepal website, one search away.</p>
      <p class="ne">नेपाल सरकारका सबै आधिकारिक वेबसाइट, एउटै खोजमा।</p>
      <p class="url">nepaliregistry.com</p>
    </div>
  </body>
</html>`

const server = createServer((_req, res) => {
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
  res.end(html)
})
await new Promise((resolveListen) => server.listen(0, '127.0.0.1', resolveListen))
const { port } = server.address()
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/local/bin/google-chrome', args: ['--no-sandbox'] })
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'networkidle' })
const png = await page.screenshot({ type: 'png' })
writeFileSync(resolve(root, 'public/og.png'), png)
await browser.close()
server.close()
console.log('wrote public/og.png')
