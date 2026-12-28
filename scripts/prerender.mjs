import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, resolve } from 'node:path'

const SITE = 'https://nepaliregistry.com'
const root = fileURLToPath(new URL('..', import.meta.url))
const { render, ROUTES, TITLES } = await import(pathToFileURL(resolve(root, 'dist-ssr/entry-server.js')).href)
const template = readFileSync(resolve(root, 'dist/index.html'), 'utf8')
const assets = readdirSync(resolve(root, 'dist/assets'))

// Latin faces for English text, plus Noto Sans Devanagari: stacked Nepali copies size the hero and
// section titles, so a late Devanagari swap would move the search field under them.
const preload = [/^instrument-sans-latin-wght-normal-.*\.woff2$/, /^newsreader-latin-wght-normal-.*\.woff2$/, /^noto-sans-devanagari-devanagari-.*\.woff2$/]
  .map((re) => assets.find((f) => re.test(f)))
  .filter(Boolean)
  .map((f) => `<link rel="preload" href="/assets/${f}" as="font" type="font/woff2" crossorigin />`)
  .join('\n    ')

const escape = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

for (const route of ROUTES) {
  const url = `${SITE}${route}`
  const title = escape(TITLES[route])
  const html = template
    .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>\n    ${preload}`)
    .replace(/<link rel="canonical" href="[^"]*"/, `<link rel="canonical" href="${url}"`)
    .replace(/<meta property="og:url" content="[^"]*"/, `<meta property="og:url" content="${url}"`)
    .replace(/<meta property="og:title" content="[^"]*"/, `<meta property="og:title" content="${title}"`)
    .replace('<div id="root"></div>', `<div id="root" data-prerendered>${render(route)}</div>`)

  if (!html.includes('data-prerendered>')) throw new Error(`prerender ${route}: #root placeholder not found`)
  if (!html.includes(`<link rel="canonical" href="${url}"`)) throw new Error(`prerender ${route}: canonical not set`)
  // `/registry/index.html` for directory-style hosts, `/registry.html` for clean-URL hosts and `vite preview`.
  const outs = route === '/' ? ['index.html'] : [`${route.slice(1)}/index.html`, `${route.slice(1)}.html`]
  for (const file of outs) {
    const out = resolve(root, 'dist', file)
    mkdirSync(dirname(out), { recursive: true })
    writeFileSync(out, html)
  }
  console.log(`prerendered ${route} -> ${outs.join(', ')} (${(html.length / 1024).toFixed(1)} kB)`)
}

// The old /registry page is now the homepage's #registry section. A static redirect keeps old links,
// bookmarks and search results working on hosts that serve files before the single-page fallback.
const redirect = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>The registry · Nepali Registry</title>
    <link rel="canonical" href="${SITE}/" />
    <meta name="robots" content="noindex" />
    <meta http-equiv="refresh" content="0; url=/#registry" />
    <script>
      // Keep a deep link such as /registry#portal-nrb or /registry#service.
      location.replace('/' + (location.hash || '#registry'))
    </script>
  </head>
  <body>
    <p>The registry now lives on the <a href="/#registry">Nepali Registry homepage</a>.</p>
  </body>
</html>
`
for (const file of ['registry/index.html', 'registry.html']) {
  const out = resolve(root, 'dist', file)
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, redirect)
}
console.log('redirect /registry -> /#registry')

rmSync(resolve(root, 'dist-ssr'), { recursive: true, force: true })
