// Compare a locally saved map export with our edition tag and simplified SVG shapes.
import { readFileSync, readdirSync } from 'node:fs'
import source from '../../src/data/mapSource.json' with { type: 'json' }

const paths = process.argv.slice(2)
if (!paths.length) {
  console.error('Usage: npm run map:identify -- <saved map files...>')
  process.exit(2)
}

const dir = new URL('../../public/map/', import.meta.url)
const regions = new Map()
for (const file of readdirSync(dir).filter(name => /^(country|\d{3})\.json$/.test(name))) {
  const { data } = JSON.parse(readFileSync(new URL(file, dir)))
  for (const layer of Object.values(data)) {
    for (const [id, [path]] of Object.entries(layer.regions)) {
      if (path.length >= 128) regions.set(path, id)
    }
  }
}

for (const file of paths) {
  const text = readFileSync(file, 'utf8')
  const matches = new Set()
  for (const [path] of text.matchAll(/(?:M[0-9, ]+Z)+/g)) {
    if (regions.has(path)) matches.add(regions.get(path))
  }
  console.log(file)
  console.log('Edition marker', text.includes(source.edition) ? source.edition : 'absent')
  console.log('Exact region paths', matches.size, [...matches].slice(0, 10).join(', '))
}
console.log('Matches can indicate reuse. Review the context and attribution separately.')
