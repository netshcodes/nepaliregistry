// Alias lookup: an office keyword should return that office first.
// Usage: node scripts/alias-lookup.mjs
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))
const cases = [
  { query: 'jagga namasari', office: 'dolma' },
  { query: 'lalpurja namasari', office: 'dolma' },
  { query: 'nirkhelchaur', office: 'dolma' },
]

const server = await createServer({ root, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false } })
try {
  const { portals } = await server.ssrLoadModule('/src/data/portals.ts')
  const { services } = await server.ssrLoadModule('/src/data/services.ts')
  const { buildIndex, buildServiceIndex } = await server.ssrLoadModule('/src/lib/fuzzy.ts')
  const { searchFused, officeOf, FUSION } = await server.ssrLoadModule('/src/lib/fusion.ts')
  const { classifier } = await server.ssrLoadModule('/src/lib/classifier/index.ts')
  const model = JSON.parse(readFileSync(new URL('../src/lib/classifier/model.json', import.meta.url), 'utf8'))
  if (!model.classes?.length) throw new Error('Classifier model is missing classes')

  const index = buildIndex(portals)
  const serviceIndex = buildServiceIndex(services)
  const limits = { offices: portals.length, services: 6 }
  let failed = 0
  for (const { query, office } of cases) {
    const ranked = [...new Set(searchFused(index, serviceIndex, query, limits, classifier, FUSION).offices.map(officeOf))]
    const top = ranked[0]
    if (top !== office) {
      console.error(`alias lookup failed: ${query} -> ${top ?? '(none)'} (want ${office})`)
      failed++
    } else {
      console.log(`alias lookup: ${query} -> ${office}`)
    }
  }
  if (failed) process.exit(1)
} finally {
  await server.close()
}
