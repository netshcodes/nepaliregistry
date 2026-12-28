// Checks that the submissions API answers cleanly on a preview without a database. node scripts/no-db-test.mjs
import assert from 'node:assert/strict'
import { createServer } from 'vite'

const server = await createServer({ logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false } })
try {
  const { default: worker } = await server.ssrLoadModule('/worker/index.ts')
  const env = { ASSETS: { fetch: async () => new Response('asset') }, REVIEW_SECRET: 'x'.repeat(32) }
  const call = (path, method = 'GET') => worker.fetch(new Request(`https://preview.example${path}`, { method }), env)

  for (const [path, method] of [
    ['/api/submissions', 'GET'],
    ['/api/submissions', 'POST'],
    ['/api/submissions/token', 'GET'],
    ['/api/review', 'GET'],
    ['/api/review/1/approve', 'POST'],
    ['/api/review/1/reject', 'POST'],
  ]) {
    const res = await call(path, method)
    assert.equal(res.status, 503, `${method} ${path}`)
    assert.deepEqual(await res.json(), { error: 'unavailable' })
  }
  assert.equal((await call('/api/other')).status, 404)
  assert.equal(await (await call('/')).text(), 'asset')
  console.log('no-db test passed')
} finally {
  await server.close()
}
