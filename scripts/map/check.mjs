import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import source from '../../src/data/mapSource.json' with { type: 'json' }

function load(file) {
  const record = JSON.parse(readFileSync(new URL(`../../public/map/${file}.json`, import.meta.url)))
  assert.deepEqual(record.source, source)
  return record.data
}
const country = load('country')
const places = load('places')
const history = load('history')
const hosts = new Set()
const wards = new Set()
const codes = Object.keys(places)
const children = id => codes.filter(c => c.startsWith(id) && c.length === (id ? id.length + 2 : 1))

function check(layer, expected) {
  const keys = Object.keys(layer.regions).filter(k => !k.endsWith('00'))
  assert.deepEqual(keys.sort(), expected.sort())
  for (const id of keys) {
    const [path, x, y] = layer.regions[id]
    assert.match(path, /^M[0-9, MZ]+Z$/)
    assert(x >= 0 && y >= 0 && x <= layer.size[0] && y <= layer.size[1], id)
  }
}

check(country[''], children(''))
for (const province of children('')) {
  check(country[province], children(province))
  for (const district of children(province)) {
    const layers = load(district)
    check(layers[district], children(district))
    for (const local of children(district)) {
      const { host, wards: count } = places[local]
      assert.match(host, /^[a-z0-9-]+(?:\.[a-z0-9-]+)*\.gov\.np$/)
      assert(!hosts.has(host), host)
      hosts.add(host)
      const ids = Array.from({ length: count }, (_, i) => local + String(i + 1).padStart(2, '0'))
      check(layers[local], ids)
      ids.forEach(id => wards.add(id))
    }
  }
}

assert.deepEqual([children('').length, codes.filter(c => c.length === 3).length, hosts.size, wards.size], [7, 77, 753, 6743])
for (const [year, districts] of Object.entries(history)) {
  assert.equal(Object.keys(districts).length, 75)
  let total = 0
  let incomplete = 0
  for (const areas of Object.values(districts)) {
    for (const numbers of Object.values(areas)) {
      for (const [number, destinations] of Object.entries(numbers)) {
        total++
        assert(+number > 0 && +number <= 35)
        assert(destinations.length)
        if (destinations.includes(null)) incomplete++
        for (const id of destinations) assert(id === null || wards.has(id), id)
      }
    }
  }
  console.log(`${year} · ${total} old wards, ${incomplete} with unresolved destinations`)
}
assert.deepEqual(history[2011].Kathmandu['Kirtipur N.P.'][17], ['3060909'])
assert.deepEqual(history[2014].Parsa['Hariharpur VDC'][1], ['2081003', '2081103'])
assert.deepEqual(history[2011].Solukhumbu.Tingla[1], ['1030711'])
assert.deepEqual(history[2011].Baglung.Rajkut[1], ['4110607'])
console.log('All layers, ward references and local website formats passed.')
