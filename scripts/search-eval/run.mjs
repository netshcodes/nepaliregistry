// Compares keyword-only search with fused search on the held-out queries in heldout.csv.
// Usage: npm run eval:search [-- --set short] [-- --details]
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('../..', import.meta.url))
const details = process.argv.includes('--details')
const setArg = process.argv.indexOf('--set')
const set = setArg === -1 ? 'heldout' : process.argv[setArg + 1]
const rows = readFileSync(new URL(`./${set}.csv`, import.meta.url), 'utf8')
  .trim()
  .split('\n')
  .slice(1)
  .map((line) => {
    const [office, script, ...rest] = line.split(',')
    return { office, script, query: rest.join(',') }
  })

const server = await createServer({ root, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false } })
try {
  const { portals } = await server.ssrLoadModule('/src/data/portals.ts')
  const { services } = await server.ssrLoadModule('/src/data/services.ts')
  const { buildIndex, buildServiceIndex } = await server.ssrLoadModule('/src/lib/fuzzy.ts')
  const { searchFused, officeOf, FUSION } = await server.ssrLoadModule('/src/lib/fusion.ts')
  const { scorer } = await server.ssrLoadModule('/src/lib/classifier/index.ts')
  const { officePages } = await server.ssrLoadModule('/src/lib/pages.ts')
  const model = JSON.parse(readFileSync(new URL('../../src/lib/classifier/model.json', import.meta.url), 'utf8'))

  const known = new Set(officePages.map((p) => p.id))
  const missing = model.classes.filter((c) => !known.has(c))
  if (missing.length) throw new Error(`Classifier classes without an office page: ${missing.join(', ')}`)

  const index = buildIndex(portals)
  const serviceIndex = buildServiceIndex(services)
  const limits = { offices: portals.length, services: 6 }
  const rank = (query, options) =>
    [...new Set(searchFused(index, serviceIndex, query, limits, options ? scorer.predict : null, options ?? FUSION).offices.map(officeOf))]

  const variants = {
    keyword: null,
    'fused 0.15': { ...FUSION, gate: 0.15 },
    'fused 0.3': { ...FUSION, gate: 0.3 },
  }
  const sensitivity = {
    'fused 0.15 w_ml=0.5': { ...FUSION, gate: 0.15, wMl: 0.5 },
    'fused 0.15 w_ml=2': { ...FUSION, gate: 0.15, wMl: 2 },
    'fused 0.3 w_ml=0.5': { ...FUSION, gate: 0.3, wMl: 0.5 },
    'fused 0.3 w_ml=2': { ...FUSION, gate: 0.3, wMl: 2 },
  }

  const results = rows.map((r) => {
    const out = { ...r, ml: scorer.predict(r.query, 3) }
    for (const [name, o] of Object.entries({ ...variants, ...sensitivity })) out[name] = rank(r.query, o)
    out.classifier = out.ml.map((p) => p.office)
    return out
  })

  const score = (list, name) => {
    const top1 = list.filter((r) => r[name][0] === r.office).length
    const top3 = list.filter((r) => r[name].slice(0, 3).includes(r.office)).length
    const empty = list.filter((r) => !r[name].length).length
    return { variant: name, queries: list.length, top1, top3, empty }
  }

  for (const script of ['all', 'english', 'romanized', 'devanagari']) {
    const list = script === 'all' ? results : results.filter((r) => r.script === script)
    console.log(`\n${script}`)
    console.table([...Object.keys(variants), 'classifier'].map((v) => score(list, v)))
  }

  console.log('\nweight sensitivity')
  console.table(Object.keys(sensitivity).map((v) => score(results, v)))

  for (const name of ['fused 0.15', 'fused 0.3']) {
    const gate = variants[name].gate
    const open = results.filter((r) => r.ml[0].score >= gate)
    const won = results.filter((r) => r.keyword[0] !== r.office && r[name][0] === r.office)
    const lost = results.filter((r) => r.keyword[0] === r.office && r[name][0] !== r.office)
    const won3 = results.filter((r) => !r.keyword.slice(0, 3).includes(r.office) && r[name].slice(0, 3).includes(r.office))
    const lost3 = results.filter((r) => r.keyword.slice(0, 3).includes(r.office) && !r[name].slice(0, 3).includes(r.office))
    console.log(`\n${name}: gate open on ${open.length}; top-1 +${won.length}/-${lost.length}; top-3 +${won3.length}/-${lost3.length}`)
    console.table([score(open, 'keyword'), score(open, name)])
    for (const r of lost) console.log(`  lost top-1: ${r.query} -> ${r[name][0]} (want ${r.office})`)
    for (const r of lost3) console.log(`  lost top-3: ${r.query} -> ${r[name].slice(0, 3).join(' ')} (want ${r.office})`)
  }

  // Navigational check: typing an office's own name should still find that office.
  const names = officePages.flatMap((p) => [p.nameEn, p.nameNe].map((query) => ({ office: p.id, query })))
  console.log('\noffice names')
  console.table(
    Object.entries(variants).map(([variant, o]) => {
      const ranked = names.map((n) => ({ ...n, [variant]: rank(n.query, o) }))
      return score(ranked, variant)
    }),
  )

  if (details) {
    for (const r of results) {
      const ml = r.ml.map((p) => `${p.office}:${p.score.toFixed(2)}`).join(' ')
      console.log([r.script, r.office, r.query, `kw=${r.keyword.slice(0, 3).join(' ')}`, `ml=${ml}`, `f15=${r['fused 0.15'].slice(0, 3).join(' ')}`].join(' | '))
    }
  }
} finally {
  await server.close()
}
