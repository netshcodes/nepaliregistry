import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, resolve } from 'node:path'

const SITE = 'https://nepaliregistry.com'
const root = fileURLToPath(new URL('..', import.meta.url))
const { render, PRERENDER, PRIVATE_ROUTES, seoHeadHtml, redirectSlugs, redirectTarget } = await import(
  pathToFileURL(resolve(root, 'dist-ssr/entry-server.js')).href
)
const template = readFileSync(resolve(root, 'dist/index.html'), 'utf8')
const assets = readdirSync(resolve(root, 'dist/assets'))

// Latin faces for English text, plus Noto Sans Devanagari: stacked Nepali copies size the hero and
// section titles, so a late Devanagari swap would move the search field under them.
const preload = [/^instrument-sans-latin-wght-normal-.*\.woff2$/, /^newsreader-latin-wght-normal-.*\.woff2$/, /^noto-sans-devanagari-devanagari-.*\.woff2$/]
  .map((re) => assets.find((f) => re.test(f)))
  .filter(Boolean)
  .map((f) => `<link rel="preload" href="/assets/${f}" as="font" type="font/woff2" crossorigin />`)
  .join('\n    ')

const publicPath = (route, lang) => (lang === 'ne' ? (route === '/' ? '/ne' : `/ne${route}`) : route)

function pageHtml(route, lang, { indexable = true } = {}) {
  const path = publicPath(route, lang)
  const head = seoHeadHtml(route, lang)
  let html = template
    .replace(/<html lang="[^"]*"/, `<html lang="${lang}"`)
    .replace(/<!-- seo:start -->[\s\S]*?<!-- seo:end -->/, `<!-- seo:start -->\n    ${head}\n    <!-- seo:end -->${preload ? `\n    ${preload}` : ''}`)
    .replace('<div id="root"></div>', `<div id="root" data-prerendered data-route="${path}" data-lang="${lang}">${render(route, lang)}</div>`)

  if (!html.includes('data-prerendered')) throw new Error(`prerender ${path}: #root placeholder not found`)
  if (!html.includes(`hreflang="en"`) && indexable) throw new Error(`prerender ${path}: hreflang missing`)
  if (indexable && !html.includes(`<link rel="canonical"`)) throw new Error(`prerender ${path}: canonical not set`)
  if (!html.includes('application/ld+json') && indexable) throw new Error(`prerender ${path}: JSON-LD missing`)
  return html
}

function writeRoute(path, html) {
  const outs = path === '/' ? ['index.html'] : path === '/ne' ? ['ne/index.html', 'ne.html'] : [`${path.slice(1)}/index.html`, `${path.slice(1)}.html`]
  for (const file of outs) {
    const out = resolve(root, 'dist', file)
    mkdirSync(dirname(out), { recursive: true })
    writeFileSync(out, html)
  }
  return outs
}

const LANGS = ['en', 'ne']

for (const route of PRERENDER) {
  for (const lang of LANGS) {
    const path = publicPath(route, lang)
    const outs = writeRoute(path, pageHtml(route, lang))
    console.log(`prerendered ${path} -> ${outs.join(', ')}`)
  }
}

for (const route of PRIVATE_ROUTES) {
  const outs = writeRoute(route, pageHtml(route, 'en', { indexable: false }))
  console.log(`prerendered private ${route} -> ${outs.join(', ')}`)
}

const notFound = pageHtml('/404', 'en', { indexable: false })
writeFileSync(resolve(root, 'dist/404.html'), notFound)
console.log('prerendered 404.html')

function redirectPage({ title, canonical, target, body, lang = 'en' }) {
  return `<!doctype html>
<html lang="${lang}">
  <head>
    <meta charset="UTF-8" />
    <title>${title}</title>
    <link rel="canonical" href="${canonical}" />
    <meta name="robots" content="noindex" />
    <meta http-equiv="refresh" content="0; url=${target}" />
    <script>location.replace(${JSON.stringify(target)})</script>
  </head>
  <body>
    <p>${body}</p>
  </body>
</html>
`
}

// The old /registry page is now the homepage's #registry section. A static redirect keeps old links,
// bookmarks and search results working on hosts that serve files before the single-page fallback.
for (const [fileBase, lang, target] of [
  ['registry', 'en', '/#registry'],
  ['ne/registry', 'ne', '/ne#registry'],
]) {
  const html = redirectPage({
    title: lang === 'ne' ? 'दर्ता · नेपाली रजिस्ट्री' : 'The registry · Nepali Registry',
    canonical: `${SITE}${lang === 'ne' ? '/ne' : '/'}`,
    target,
    body:
      lang === 'ne'
        ? 'दर्ता अब <a href="/ne#registry">नेपाली रजिस्ट्रीको गृहपृष्ठमा</a> छ।'
        : 'The registry now lives on the <a href="/#registry">Nepali Registry homepage</a>.',
    lang,
  })
  for (const file of [`${fileBase}/index.html`, `${fileBase}.html`]) {
    const out = resolve(root, 'dist', file)
    mkdirSync(dirname(out), { recursive: true })
    writeFileSync(out, html)
  }
  console.log(`redirect /${fileBase} -> ${target}`)
}

for (const slug of redirectSlugs) {
  const target = redirectTarget(slug)
  if (!target) continue
  for (const lang of LANGS) {
    const localized = publicPath(target.startsWith('/#') ? '/' : target, lang) + (target.includes('#') ? target.slice(target.indexOf('#')) : '')
    const dest = target === '/#registry' ? (lang === 'ne' ? '/ne#registry' : '/#registry') : localized
    const canonical = `${SITE}${dest.startsWith('/#') || dest.startsWith('/ne#') ? (lang === 'ne' ? '/ne' : '/') : dest}`
    const page = redirectPage({
      title: lang === 'ne' ? 'नेपाली रजिस्ट्री' : 'Nepali Registry',
      canonical,
      target: dest,
      body: lang === 'ne' ? `यो ठेगाना अब <a href="${dest}">कार्यालय पृष्ठ</a> खोल्छ।` : `This address now opens <a href="${dest}">the office page</a>.`,
      lang,
    })
    const base = lang === 'ne' ? `ne/registry/${slug}` : `registry/${slug}`
    for (const file of [`${base}/index.html`, `${base}.html`]) {
      const out = resolve(root, 'dist', file)
      mkdirSync(dirname(out), { recursive: true })
      writeFileSync(out, page)
    }
    console.log(`redirect /${base} -> ${dest}`)
  }
}

const sitemapUrls = PRERENDER.flatMap((route) =>
  LANGS.map((lang) => {
    const path = publicPath(route, lang)
    const loc = `${SITE}${path === '/' ? '/' : path}`
    const en = `${SITE}${route === '/' ? '/' : route}`
    const ne = `${SITE}${route === '/' ? '/ne' : `/ne${route}`}`
    return `  <url>
    <loc>${loc}</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${en}" />
    <xhtml:link rel="alternate" hreflang="ne" href="${ne}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${en}" />
  </url>`
  }),
)

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${sitemapUrls.join('\n')}
</urlset>
`
writeFileSync(resolve(root, 'dist/sitemap.xml'), sitemap)
writeFileSync(resolve(root, 'public/sitemap.xml'), sitemap)
console.log(`sitemap ${PRERENDER.length * LANGS.length} urls`)

rmSync(resolve(root, 'dist-ssr'), { recursive: true, force: true })
