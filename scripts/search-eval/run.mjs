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
  const { searchFused, officeOf, gatedPredictions, FUSION } = await server.ssrLoadModule('/src/lib/fusion.ts')
  const { classifier } = await server.ssrLoadModule('/src/lib/classifier/index.ts')
  const { officePages } = await server.ssrLoadModule('/src/lib/pages.ts')
  const model = JSON.parse(readFileSync(new URL('../../src/lib/classifier/model.json', import.meta.url), 'utf8'))

  const known = new Set(officePages.map((p) => p.id))
  const missing = model.classes.filter((c) => !known.has(c))
  if (missing.length) throw new Error(`Classifier classes without an office page: ${missing.join(', ')}`)

  const index = buildIndex(portals)
  const serviceIndex = buildServiceIndex(services)
  const limits = { offices: portals.length, services: 6 }
  const rank = (query, options) =>
    [...new Set(searchFused(index, serviceIndex, query, limits, options ? classifier : null, options ?? FUSION).offices.map(officeOf))]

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
    const out = { ...r, ml: classifier.predict(r.query, 3) }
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
    const open = results.filter((r) => gatedPredictions(classifier, r.query, variants[name]))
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

  // Registry keywords: an exact keyword should put one of the offices that list it first.
  const { normalize } = await server.ssrLoadModule('/src/lib/fuzzy.ts')
  const byId = new Map(portals.map((p) => [p.id, p]))
  const owners = new Map()
  const own = (text, office) => {
    const key = normalize(text)
    owners.set(key, (owners.get(key) ?? new Set()).add(office))
  }
  for (const p of portals) for (const t of [p.nameEn, p.nameNe, p.id, new URL(p.url).hostname.replace(/^www\./, '').split('.')[0], ...p.keywords]) own(t, officeOf(p))
  for (const s of services) for (const t of [s.nameEn, s.nameNe, ...s.keywords]) own(t, officeOf(byId.get(s.office)))
  const keywords = [...new Set(officePages.flatMap((p) => p.keywords.map(normalize)))]
  console.log('\nexact keywords')
  console.table(
    Object.entries(variants).map(([variant, o]) => ({
      variant,
      queries: keywords.length,
      top1: keywords.filter((k) => owners.get(k).has(rank(k, o)[0])).length,
    })),
  )

  const offTopic = readFileSync(new URL('./offtopic.csv', import.meta.url), 'utf8')
    .trim()
    .split('\n')
    .slice(1)
    .map((line) => line.slice(line.indexOf(',') + 1))
  const unfiltered = (gate) => ({ ...FUSION, gate, minShare: 0, minMargin: 0, minKnown: 0 })
  console.log('\noff-topic queries that return results')
  console.table(
    Object.entries({ ...variants, 'unfiltered 0.15': unfiltered(0.15), 'unfiltered 0.3': unfiltered(0.3) }).map(([variant, o]) => {
      const hits = offTopic.filter((q) => rank(q, o).length)
      return { variant, queries: offTopic.length, hits: hits.length }
    }),
  )
  for (const name of ['fused 0.15', 'fused 0.3']) {
    for (const q of offTopic) {
      const r = rank(q, variants[name])
      if (r.length) console.log(`  ${name}: ${q} -> ${r.slice(0, 3).join(' ')}`)
    }
  }

  if (details) {
    for (const r of results) {
      const ml = r.ml.map((p) => `${p.office}:${p.score.toFixed(2)}`).join(' ')
      console.log([r.script, r.office, r.query, `kw=${r.keyword.slice(0, 3).join(' ')}`, `ml=${ml}`, `f15=${r['fused 0.15'].slice(0, 3).join(' ')}`].join(' | '))
    }
  }
} finally {
  await server.close()
}
