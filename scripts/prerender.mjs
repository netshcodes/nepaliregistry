import { readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const root = fileURLToPath(new URL('..', import.meta.url))
const { render } = await import(pathToFileURL(resolve(root, 'dist-ssr/entry-server.js')).href)
const htmlPath = resolve(root, 'dist/index.html')
const assets = readdirSync(resolve(root, 'dist/assets'))

const preload = [/^instrument-sans-latin-wght-normal-.*\.woff2$/, /^newsreader-latin-wght-normal-.*\.woff2$/]
  .map((re) => assets.find((f) => re.test(f)))
  .filter(Boolean)
  .map((f) => `<link rel="preload" href="/assets/${f}" as="font" type="font/woff2" crossorigin />`)
  .join('\n    ')

const cssLink = /<link rel="stylesheet" crossorigin href="\/assets\/(index-[^"]+\.css)">/
const template = readFileSync(htmlPath, 'utf8')
const cssFile = template.match(cssLink)?.[1]
if (!cssFile) throw new Error('prerender: stylesheet link not found')
const css = readFileSync(resolve(root, 'dist/assets', cssFile), 'utf8')

// Inlining the stylesheet removes the only render-blocking request on first paint.
const html = template
  .replace(cssLink, () => `<style>${css}</style>`)
  .replace('</title>', `</title>\n    ${preload}`)
  .replace('<div id="root"></div>', `<div id="root" data-prerendered>${render()}</div>`)

if (!html.includes('data-prerendered>')) throw new Error('prerender: #root placeholder not found')
writeFileSync(htmlPath, html)
rmSync(resolve(root, 'dist-ssr'), { recursive: true, force: true })
console.log(`prerendered dist/index.html (${(html.length / 1024).toFixed(1)} kB), preloaded ${preload ? 2 : 0} fonts`)
