import { portals } from '../src/data/portals'
import { hostExists } from './dns'
import { services } from '../src/data/services'
import {
  LIMITS,
  cleanText,
  hostKey,
  isCategory,
  isVerification,
  parseGovLink,
  type ApprovedSubmission,
  type PendingSubmission,
  type ReviewSubmission,
  type SubmissionError,
} from '../src/lib/submission'

interface D1Result<T> {
  results: T[]
  meta: { changes: number }
}
interface D1Statement {
  bind(...values: unknown[]): D1Statement
  first<T = Record<string, unknown>>(): Promise<T | null>
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>
  run(): Promise<D1Result<unknown>>
}
interface D1Database {
  prepare(sql: string): D1Statement
}

interface Env {
  /** Absent on branch previews, which run without a database. */
  DB?: D1Database
  ASSETS: { fetch(request: Request): Promise<Response> }
  REVIEW_SECRET?: string
  /** Local testing only: a stand-in DNS-over-HTTPS endpoint. */
  DOH_URL?: string
}

interface Row {
  id: number
  host: string
  url: string
  name: string
  description: string
  status: ReviewSubmission['status']
  created_at: number
  reviewed_at: number | null
  category: ReviewSubmission['category']
  verified: ReviewSubmission['verified']
  name_en: string | null
  name_ne: string | null
  desc_en: string | null
  desc_ne: string | null
}

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

const MIN_FILL_MS = 2_000
const TOKEN_TTL_MS = HOUR
const MAX_PENDING = 100
const MAX_BODY = 4_096
const MIN_SECRET = 24

const KNOWN_HOSTS = new Set([...portals, ...services].map((x) => hostKey(new URL(x.url).hostname)))

const SECURITY_HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
  'content-security-policy': "default-src 'none'; frame-ancestors 'none'",
  'referrer-policy': 'no-referrer',
  'x-robots-tag': 'noindex',
}

function json(body: unknown, status = 200, extra: Record<string, string> = {}) {
  // Escaping these keeps the payload inert even if it is ever inlined into HTML.
  const text = JSON.stringify(body).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026')
  return new Response(text, { status, headers: { ...SECURITY_HEADERS, ...extra } })
}

const fail = (error: SubmissionError, status: number, extra?: Record<string, string>) => json({ error }, status, extra)

const day = (ms: number) => new Date(ms).toISOString().slice(0, 10)

const pendingOut = (r: Row): PendingSubmission => ({
  id: r.id,
  url: r.url,
  name: r.name,
  desc: r.description,
  submittedOn: day(r.created_at),
})

const approvedOut = (r: Row): ApprovedSubmission => ({
  id: r.id,
  url: r.url,
  category: r.category!,
  verified: r.verified!,
  nameEn: r.name_en!,
  nameNe: r.name_ne!,
  descEn: r.desc_en!,
  descNe: r.desc_ne!,
  reviewedOn: day(r.reviewed_at ?? r.created_at),
})

const reviewOut = (r: Row): ReviewSubmission => ({
  ...pendingOut(r),
  status: r.status,
  category: r.category,
  verified: r.verified,
  nameEn: r.name_en,
  nameNe: r.name_ne,
  descEn: r.desc_en,
  descNe: r.desc_ne,
  reviewedOn: r.reviewed_at ? day(r.reviewed_at) : null,
})

const encoder = new TextEncoder()
const hex = (buf: ArrayBuffer | Uint8Array) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')

async function sameSecret(a: string, b: string) {
  const [x, y] = await Promise.all([crypto.subtle.digest('SHA-256', encoder.encode(a)), crypto.subtle.digest('SHA-256', encoder.encode(b))])
  const p = new Uint8Array(x)
  const q = new Uint8Array(y)
  let diff = 0
  for (let i = 0; i < p.length; i++) diff |= p[i] ^ q[i]
  return diff === 0
}

let signingKey: Promise<CryptoKey> | null = null

/** A random key kept in D1, used to sign form tokens and to hash visitor addresses. */
function keyFor(db: D1Database) {
  signingKey ??= (async () => {
    const fresh = hex(crypto.getRandomValues(new Uint8Array(32)))
    await db.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES ('signing_key', ?)").bind(fresh).run()
    const row = await db.prepare("SELECT value FROM settings WHERE key = 'signing_key'").first<{ value: string }>()
    return crypto.subtle.importKey('raw', encoder.encode(row!.value), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  })().catch((e) => {
    signingKey = null
    throw e
  })
  return signingKey
}

async function sign(db: D1Database, value: string) {
  return hex(await crypto.subtle.sign('HMAC', await keyFor(db), encoder.encode(value)))
}

/** IPv6 visitors are grouped by /64, since one connection usually holds the whole block. */
function clientAddress(request: Request) {
  const ip = request.headers.get('cf-connecting-ip') ?? 'unknown'
  if (!ip.includes(':')) return ip
  const [head, tail = ''] = ip.split('::')
  const left = head ? head.split(':') : []
  const right = tail ? tail.split(':') : []
  const groups = ip.includes('::') ? [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right] : left
  return groups.slice(0, 4).map((g) => g.toLowerCase().replace(/^0+(?=.)/, '')).join(':')
}

const clientKey = async (db: D1Database, request: Request) => (await sign(db, `ip:${clientAddress(request)}`)).slice(0, 32)

/** Counts one hit in a fixed window. Returns the seconds to wait when the limit is exceeded. */
async function hit(db: D1Database, key: string, limit: number, windowMs: number): Promise<number> {
  const now = Date.now()
  const row = await db
    .prepare(
      `INSERT INTO rate_limits (key, count, reset_at) VALUES (?1, 1, ?2)
       ON CONFLICT (key) DO UPDATE SET
         count = CASE WHEN reset_at <= ?3 THEN 1 ELSE count + 1 END,
         reset_at = CASE WHEN reset_at <= ?3 THEN ?2 ELSE reset_at END
       RETURNING count, reset_at`,
    )
    .bind(key, now + windowMs, now)
    .first<{ count: number; reset_at: number }>()
  if (Math.random() < 0.05) await db.prepare('DELETE FROM rate_limits WHERE reset_at <= ?').bind(now).run()
  return row && row.count > limit ? Math.max(1, Math.ceil((row.reset_at - now) / 1000)) : 0
}

async function blocked(db: D1Database, key: string, limit: number): Promise<number> {
  const now = Date.now()
  const row = await db.prepare('SELECT count, reset_at FROM rate_limits WHERE key = ? AND reset_at > ?').bind(key, now).first<{ count: number; reset_at: number }>()
  return row && row.count >= limit ? Math.max(1, Math.ceil((row.reset_at - now) / 1000)) : 0
}

const limited = (wait: number) => fail('rate_limited', 429, { 'retry-after': String(wait) })

function sameOrigin(request: Request) {
  const origin = request.headers.get('origin')
  const site = request.headers.get('sec-fetch-site')
  if (site && site !== 'same-origin') return false
  return origin === new URL(request.url).origin
}

async function readBody(request: Request): Promise<Record<string, unknown> | null> {
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) return null
  const declared = Number(request.headers.get('content-length') ?? 0)
  if (declared > MAX_BODY || !request.body) return null
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > MAX_BODY) {
      await reader.cancel()
      return null
    }
    chunks.push(value)
  }
  const bytes = new Uint8Array(size)
  let at = 0
  for (const c of chunks) {
    bytes.set(c, at)
    at += c.byteLength
  }
  try {
    const body: unknown = JSON.parse(new TextDecoder().decode(bytes))
    return body && typeof body === 'object' && !Array.isArray(body) ? (body as Record<string, unknown>) : null
  } catch {
    return null
  }
}

async function issueToken(request: Request, db: D1Database) {
  const client = await clientKey(db, request)
  const wait = await hit(db, `token:${client}`, 30, HOUR)
  if (wait) return limited(wait)
  const payload = `${Date.now()}.${hex(crypto.getRandomValues(new Uint8Array(12)))}`
  return json({ token: `${payload}.${await sign(db, `form:${client}:${payload}`)}` })
}

async function checkToken(db: D1Database, client: string, token: unknown): Promise<{ error: SubmissionError } | { nonce: string }> {
  if (typeof token !== 'string') return { error: 'expired' }
  const m = /^(\d{13})\.([0-9a-f]{24})\.([0-9a-f]{64})$/.exec(token)
  if (!m) return { error: 'expired' }
  const [, issued, nonce, mac] = m
  if (!(await sameSecret(mac, await sign(db, `form:${client}:${issued}.${nonce}`)))) return { error: 'expired' }
  const age = Date.now() - Number(issued)
  if (age > TOKEN_TTL_MS || age < 0) return { error: 'expired' }
  if (age < MIN_FILL_MS) return { error: 'too_fast' }
  return { nonce }
}

/** Only approved links are public. Pending and rejected ones are visible to /review alone. */
async function listPublic(db: D1Database) {
  const { results } = await db.prepare("SELECT * FROM submissions WHERE status = 'approved' ORDER BY created_at DESC").all<Row>()
  // An entry later added to portals.ts is listed from there instead.
  return json({ approved: results.filter((r) => !KNOWN_HOSTS.has(r.host)).map(approvedOut) })
}

function resolversFor(request: Request, env: Env) {
  const local = ['127.0.0.1', 'localhost'].includes(new URL(request.url).hostname)
  return local && env.DOH_URL ? [env.DOH_URL] : undefined
}

async function submit(request: Request, env: Env, db: D1Database) {
  if (!sameOrigin(request)) return fail('bad_request', 403)
  const client = await clientKey(db, request)
  const attempts = await hit(db, `attempt:${client}`, 20, HOUR)
  if (attempts) return limited(attempts)

  const body = await readBody(request)
  if (!body) return fail('bad_request', 400)

  // The hidden field is empty for people. Bots that fill it get a quiet success.
  if (typeof body.website === 'string' && body.website.trim()) return json({ ok: true }, 201)

  const token = await checkToken(db, client, body.token)
  if ('error' in token) return fail(token.error, 400)

  const link = parseGovLink(body.url)
  if (!link.ok) return fail(link.error, 422)
  const name = cleanText(body.name, LIMITS.name)
  if (name === null) return fail('invalid_name', 422)
  const desc = cleanText(body.desc, LIMITS.desc, { required: false })
  if (desc === null) return fail('invalid_desc', 422)

  if (KNOWN_HOSTS.has(link.host)) return fail('duplicate', 409)
  const existing = await db.prepare('SELECT status FROM submissions WHERE host = ?').bind(link.host).first<{ status: string }>()
  if (existing?.status === 'approved') return fail('duplicate', 409)

  const pending = await db.prepare("SELECT COUNT(*) AS n FROM submissions WHERE status = 'pending'").first<{ n: number }>()
  if ((pending?.n ?? 0) >= MAX_PENDING) return fail('unavailable', 503)

  const quota = [
    [`submit-h:${client}`, 5, HOUR],
    [`submit-d:${client}`, 10, DAY],
    ['submit-all', 60, HOUR],
  ] as const
  for (const [key, limit] of quota) {
    const wait = await blocked(db, key, limit)
    if (wait) return limited(wait)
  }
  const lookups = (await hit(db, `dns:${client}`, 10, HOUR)) || (await hit(db, 'dns-all', 300, HOUR))
  if (lookups) return limited(lookups)

  const dns = await hostExists(new URL(link.url).hostname, resolversFor(request, env))
  if (dns === 'missing') return fail('host_not_found', 422)
  if (dns === 'failed') return fail('dns_failed', 503)

  for (const [key, limit, windowMs] of quota) {
    const wait = await hit(db, key, limit, windowMs)
    if (wait) return limited(wait)
  }
  if (await hit(db, `nonce:${token.nonce}`, 1, TOKEN_TTL_MS)) return fail('expired', 400)

  // A link already waiting or rejected gets the same reply, so the form does not reveal it.
  await db
    .prepare('INSERT INTO submissions (host, url, name, description, created_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT (host) DO NOTHING')
    .bind(link.host, link.url, name, desc, Date.now())
    .run()
  return json({ ok: true }, 201)
}

async function authorize(request: Request, env: Env, db: D1Database): Promise<Response | null> {
  const secret = env.REVIEW_SECRET
  if (!secret || secret.length < MIN_SECRET) return fail('unavailable', 503)
  const client = await clientKey(db, request)
  const key = `review-fail:${client}`
  const wait = await blocked(db, key, 10)
  if (wait) return limited(wait)
  const header = request.headers.get('authorization') ?? ''
  const given = header.startsWith('Bearer ') ? header.slice(7) : ''
  if (given && given.length <= 512 && (await sameSecret(given, secret))) return null
  await hit(db, key, 10, 15 * MINUTE)
  return fail('unauthorized', 401)
}

async function listReview(db: D1Database) {
  const { results } = await db
    .prepare("SELECT * FROM submissions ORDER BY CASE status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END, created_at DESC LIMIT 500")
    .all<Row>()
  return json({ submissions: results.map(reviewOut) })
}

async function review(request: Request, db: D1Database, id: number, action: 'approve' | 'reject') {
  if (!sameOrigin(request)) return fail('bad_request', 403)
  const current = await db.prepare('SELECT * FROM submissions WHERE id = ?').bind(id).first<Row>()
  if (!current) return fail('not_found', 404)
  const now = Date.now()

  if (action === 'reject') {
    const row = await db
      .prepare("UPDATE submissions SET status = 'rejected', reviewed_at = ? WHERE id = ? AND status != 'rejected' RETURNING *")
      .bind(now, id)
      .first<Row>()
    return row ? json({ submission: reviewOut(row) }) : fail('conflict', 409)
  }

  const body = await readBody(request)
  if (!body) return fail('bad_request', 400)
  if (!isCategory(body.category)) return fail('invalid_category', 422)
  if (!isVerification(body.verified)) return fail('invalid_verification', 422)
  const nameEn = cleanText(body.nameEn, LIMITS.name)
  const nameNe = cleanText(body.nameNe, LIMITS.name)
  if (!nameEn || !nameNe) return fail('invalid_name', 422)
  const descEn = cleanText(body.descEn, LIMITS.desc)
  const descNe = cleanText(body.descNe, LIMITS.desc)
  if (!descEn || !descNe) return fail('invalid_desc', 422)
  if (KNOWN_HOSTS.has(current.host)) return fail('duplicate', 409)

  const row = await db
    .prepare(
      `UPDATE submissions SET status = 'approved', reviewed_at = ?, category = ?, verified = ?,
         name_en = ?, name_ne = ?, desc_en = ?, desc_ne = ?
       WHERE id = ? AND status = 'pending' RETURNING *`,
    )
    .bind(now, body.category, body.verified, nameEn, nameNe, descEn, descNe, id)
    .first<Row>()
  return row ? json({ submission: reviewOut(row) }) : fail('conflict', 409)
}

async function api(request: Request, env: Env, db: D1Database, path: string): Promise<Response> {
  const { method } = request
  if (path === '/api/submissions') {
    if (method === 'GET') return listPublic(db)
    if (method === 'POST') return submit(request, env, db)
    return fail('bad_request', 405, { allow: 'GET, POST' })
  }
  if (path === '/api/submissions/token') {
    if (method === 'GET') return issueToken(request, db)
    return fail('bad_request', 405, { allow: 'GET' })
  }
  if (path === '/api/review' || path.startsWith('/api/review/')) {
    const denied = await authorize(request, env, db)
    if (denied) return denied
    if (path === '/api/review' && method === 'GET') return listReview(db)
    const m = /^\/api\/review\/(\d{1,9})\/(approve|reject)$/.exec(path)
    if (m && method === 'POST') return review(request, db, Number(m[1]), m[2] as 'approve' | 'reject')
  }
  return fail('not_found', 404)
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    if (url.hostname === 'www.nepaliregistry.com') {
      url.hostname = 'nepaliregistry.com'
      return Response.redirect(url.toString(), 301)
    }
    const path = url.pathname
    if (path !== '/api' && !path.startsWith('/api/')) {
      const asset = await env.ASSETS.fetch(request)
      if (path === '/review' || path === '/review/' || path === '/review.html') {
        const headers = new Headers(asset.headers)
        headers.set('x-robots-tag', 'noindex, nofollow')
        return new Response(asset.body, { status: asset.status, statusText: asset.statusText, headers })
      }
      return asset
    }
    const db = env.DB
    if (!db) {
      const known = path === '/api/submissions' || path === '/api/submissions/token' || path === '/api/review' || path.startsWith('/api/review/')
      return known ? fail('unavailable', 503) : fail('not_found', 404)
    }
    try {
      return await api(request, env, db, path)
    } catch (e) {
      console.error('api error', path, e instanceof Error ? e.message : String(e))
      return fail('unavailable', 503)
    }
  },
}
