// Checks the Worker's DNS lookup against a stubbed resolver. node scripts/dns-test.mjs
import assert from 'node:assert/strict'
import { hostExists } from '../worker/dns.ts'

const real = globalThis.fetch
const stub = (reply) => {
  globalThis.fetch = async (url, init) => {
    const u = new URL(url)
    assert.ok(init.signal, 'lookup has a timeout')
    return reply(u.searchParams.get('type'), u.origin)
  }
}
const ok = (body) => new Response(JSON.stringify(body), { headers: { 'content-type': 'application/dns-json' } })
const none = () => ok({ Status: 0 })

for (const [type, code] of [['A', 1], ['AAAA', 28], ['CNAME', 5]]) {
  stub((t) => (t === type ? ok({ Status: 0, Answer: [{ type: code }] }) : none()))
  assert.equal(await hostExists('x.gov.np'), 'exists', type)
}
stub(() => ok({ Status: 3 }))
assert.equal(await hostExists('x.gov.np'), 'missing')
stub(none)
assert.equal(await hostExists('x.gov.np'), 'missing')
stub(() => ok({ Status: 2 }))
assert.equal(await hostExists('x.gov.np'), 'failed')
stub(() => new Response('nope', { status: 500 }))
assert.equal(await hostExists('x.gov.np'), 'failed')
stub(() => { throw new TypeError('network') })
assert.equal(await hostExists('x.gov.np'), 'failed')
stub((t) => (t === 'AAAA' ? ok({ Status: 2 }) : none()))
assert.equal(await hostExists('x.gov.np'), 'failed')
stub((t, origin) => (origin.includes('cloudflare') ? ok({ Status: 2 }) : t === 'A' ? ok({ Status: 0, Answer: [{ type: 1 }] }) : none()))
assert.equal(await hostExists('x.gov.np'), 'exists')
globalThis.fetch = real
console.log('ok DNS lookup')
