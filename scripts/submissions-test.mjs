// Exercises the submissions API on a local `wrangler dev`.
// BASE=http://127.0.0.1:8787 REVIEW_SECRET=... node scripts/submissions-test.mjs
import assert from 'node:assert/strict'

const BASE = process.env.BASE || 'http://127.0.0.1:8787'
const SECRET = process.env.REVIEW_SECRET
if (!SECRET) throw new Error('Set REVIEW_SECRET to the value in .dev.vars')
if (!/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(BASE)) throw new Error('Run this against a local Worker only')

const run = Date.now().toString(36)
let n = 0
const freshIp = () => `10.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}.${++n % 250}`
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function call(path, { method = 'GET', body, ip = '10.0.0.1', key, origin = BASE } = {}) {
  const headers = { 'cf-connecting-ip': ip }
  if (method !== 'GET') Object.assign(headers, { 'content-type': 'application/json', origin })
  if (key) headers.authorization = `Bearer ${key}`
  const res = await fetch(BASE + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) })
  const text = await res.text()
  return { status: res.status, text, headers: res.headers, body: JSON.parse(text) }
}

const tokenFor = async (ip) => (await call('/api/submissions/token', { ip })).body.token
const reviewed = async () => (await call('/api/review', { key: SECRET })).body.submissions

// Real .gov.np hosts that are not in the directory, since the Worker checks DNS.
const used = new Set((await reviewed()).map((x) => new URL(x.url).hostname))
const free = ['kathmandu', 'lalitpurmun', 'pokharamun', 'biratnagarmun', 'butwalmun', 'dharan', 'bharatpurmun', 'hetaudamun',
  'janakpurmun', 'birgunjmun', 'itaharimun', 'nepalgunjmun', 'dhangadhimun', 'bhaktapurmun', 'kirtipurmun', 'ghorahimun',
  'tulsipurmun', 'damakmun', 'birtamodmun', 'mechinagarmun', 'bhadrapurmun', 'inaruwamun', 'rajbirajmun', 'lahanmun']
  .map((h) => `${h}.gov.np`).filter((h) => !used.has(h))
if (free.length < 8) throw new Error('No unused test hosts left. Clear the local D1 database and run again.')
const nextHost = () => free.shift()

async function submit(fields, ip = freshIp()) {
  const token = await tokenFor(ip)
  await sleep(2100)
  return call('/api/submissions', { method: 'POST', ip, body: { name: 'Test Office', desc: '', token, ...fields } })
}

// Invalid links share one token, since a refused link does not spend it.
{
  const ip = freshIp()
  const token = await tokenFor(ip)
  const fast = await call('/api/submissions', { method: 'POST', ip, body: { url: `fast-${run}.gov.np`, name: 'Fast', token } })
  assert.equal(fast.body.error, 'too_fast')
  await sleep(2100)
  const bad = [
    'https://example.com',
    'https://gov.np',
    'https://www.gov.np',
    'https://evilgov.np',
    'https://mof.gov.np.evil.com',
    'https://mof.gov.np@evil.com',
    'https://evil.com/?mof.gov.np',
    'https://mof.gov-np.com',
    'https://mof.g0v.np',
    'https://mof.gov.np:8443',
    'https://xn--mf-xka.gov.np',
    'https://mоf.gov.np',
    'https://mof%2egov.np',
    'javascript:alert(1)',
    'ftp://mof.gov.np',
    'https://evil.com\\.gov.np',
  ]
  for (const url of bad) {
    const r = await call('/api/submissions', { method: 'POST', ip, body: { url, name: 'Office', token } })
    assert.equal(r.status, 422, `${url} -> ${r.text}`)
  }
  console.log(`ok rejected ${bad.length} invalid or lookalike links`)
}

{
  const ip = freshIp()
  const token = await tokenFor(ip)
  await sleep(2100)
  const post = (fields) => call('/api/submissions', { method: 'POST', ip, body: { name: 'Office', token, ...fields } })
  assert.equal((await post({ url: 'https://www.mof.gov.np/' })).body.error, 'duplicate')
  assert.equal((await post({ url: 'mof.gov.np/en/about' })).body.error, 'duplicate')
  assert.equal((await post({ url: 'https://edlvrs.dotm.gov.np' })).body.error, 'duplicate')
  assert.equal((await post({ url: `x-${run}.gov.np`, name: '<img src=x onerror=alert(1)>' })).body.error, 'invalid_name')
  assert.equal((await post({ url: `x-${run}.gov.np`, desc: 'visit https://spam.example' })).body.error, 'invalid_desc')
  assert.equal((await call('/api/submissions', { method: 'POST', ip, origin: 'https://evil.example', body: {} })).status, 403)
  assert.equal((await post({ url: `x-${run}.gov.np`, token: 'nope' })).body.error, 'expired')
  const trap = await post({ url: `trap-${run}.gov.np`, website: 'spam' })
  assert.equal(trap.status, 201)
  assert.equal(trap.body.submission, undefined)
  console.log('ok duplicates, markup, cross-origin, bad tokens and the honeypot')
}

{
  const ip = freshIp()
  const token = await tokenFor(ip)
  await sleep(2100)
  const post = (url) => call('/api/submissions', { method: 'POST', ip, body: { url, name: 'Office', token } })
  const missing = await post(`no-such-host-${run}.gov.np`)
  assert.equal(missing.status, 422, missing.text)
  assert.equal(missing.body.error, 'host_not_found')
  let last
  for (let i = 0; i < 10; i++) last = await post(`no-such-host-${i}-${run}.gov.np`)
  assert.equal(last.status, 429, last.text)
  console.log('ok unknown hosts are refused and DNS lookups are rate limited')
}

const hostA = nextHost()
const hostB = nextHost()
const [a, b] = await Promise.all([submit({ url: hostA, name: 'Office A & Co' }), submit({ url: `http://${hostB}/home?x=1` })])
assert.equal(a.status, 201, a.text)
assert.equal(b.status, 201, b.text)
assert.deepEqual(a.body, { ok: true })
assert.equal((await submit({ url: hostA })).status, 201)
const rows = await reviewed()
const rowA = rows.find((x) => x.url === `https://${hostA}`)
const rowB = rows.find((x) => x.url === `https://${hostB}/home`)
assert.ok(rowA && rowB)
assert.equal(rows.filter((x) => x.url.includes(hostA)).length, 1)
const listing = await call('/api/submissions')
assert.deepEqual(Object.keys(listing.body), ['approved'])
assert.ok(!listing.text.includes(hostA) && !listing.text.includes(hostB))
console.log('ok submissions are stored privately and deduplicated')

assert.equal((await call('/api/review')).status, 401)
assert.equal((await call('/api/review', { key: 'wrong-key-wrong-key-wrong-key' })).status, 401)
assert.equal((await call(`/api/review/${rowA.id}/reject`, { method: 'POST', body: {} })).status, 401)
{
  const ip = freshIp()
  let last
  for (let i = 0; i < 11; i++) last = await call('/api/review', { ip, key: 'wrong' })
  assert.equal(last.status, 429)
}
console.log('ok review endpoints need the secret and limit guesses')

const fields = { category: 'service', verified: 'http', nameEn: 'Office A', nameNe: 'कार्यालय क', descEn: 'A test office.', descNe: 'परीक्षण कार्यालय।' }
const aid = rowA.id
const bid = rowB.id
assert.equal((await call(`/api/review/${aid}/approve`, { method: 'POST', key: SECRET, body: { ...fields, category: 'x' } })).status, 422)
assert.equal((await call(`/api/review/${aid}/approve`, { method: 'POST', key: SECRET, body: fields })).status, 200)
assert.equal((await call(`/api/review/${aid}/approve`, { method: 'POST', key: SECRET, body: fields })).status, 409)
assert.equal((await call(`/api/review/${bid}/reject`, { method: 'POST', key: SECRET, body: {} })).status, 200)
const pub = (await call('/api/submissions')).body
assert.ok(pub.approved.some((x) => x.id === aid))
assert.ok(!pub.approved.some((x) => x.id === bid))
assert.equal((await submit({ url: hostA })).body.error, 'duplicate')
assert.equal((await call(`/api/review/${aid}/reject`, { method: 'POST', key: SECRET, body: {} })).status, 200)
console.log('ok approve and reject')

{
  const ip = freshIp()
  const tokens = await Promise.all(Array.from({ length: 6 }, () => tokenFor(ip)))
  await sleep(2100)
  const results = []
  const hosts = tokens.map(() => nextHost())
  for (const [i, token] of tokens.entries()) {
    results.push(await call('/api/submissions', { method: 'POST', ip, body: { url: hosts[i], name: 'Rate test', token } }))
  }
  assert.deepEqual(results.map((r) => r.status), [201, 201, 201, 201, 201, 429], results.map((r) => r.text).join())
  assert.ok(results[5].headers.get('retry-after'))
  for (const row of (await reviewed()).filter((x) => x.status === 'pending' && hosts.includes(new URL(x.url).hostname))) {
    await call(`/api/review/${row.id}/reject`, { method: 'POST', key: SECRET, body: {} })
  }
  console.log('ok submissions are rate limited')
}

console.log('PASSED')
