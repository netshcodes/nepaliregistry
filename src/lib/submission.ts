import type { Category, Verification } from '../data/portals'

/** Rules shared by the submission form and the Worker. The Worker is the authority. */

export const CATEGORIES: Category[] = ['ministry', 'service', 'constitutional', 'province']
export const VERIFICATIONS: Verification[] = ['http', 'dns']

export const LIMITS = { url: 300, name: 120, desc: 280 }

export type SubmissionError =
  | 'invalid_url'
  | 'not_gov_np'
  | 'invalid_name'
  | 'invalid_desc'
  | 'invalid_category'
  | 'invalid_verification'
  | 'duplicate'
  | 'already_submitted'
  | 'rate_limited'
  | 'queue_full'
  | 'too_fast'
  | 'expired'
  | 'bad_request'
  | 'unauthorized'
  | 'not_found'
  | 'conflict'
  | 'unavailable'

export interface PendingSubmission {
  id: number
  url: string
  name: string
  desc: string
  submittedOn: string
}

export interface ApprovedSubmission {
  id: number
  url: string
  category: Category
  verified: Verification
  nameEn: string
  nameNe: string
  descEn: string
  descNe: string
  reviewedOn: string
}

export interface ReviewSubmission extends PendingSubmission {
  status: 'pending' | 'approved' | 'rejected'
  category: Category | null
  verified: Verification | null
  nameEn: string | null
  nameNe: string | null
  descEn: string | null
  descNe: string | null
  reviewedOn: string | null
}

export type GovLink = { ok: true; url: string; host: string } | { ok: false; error: 'invalid_url' | 'not_gov_np' }

const LABEL = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/

/** The host used to spot duplicates: lowercase, without a leading www. */
export const hostKey = (host: string) => host.toLowerCase().replace(/\.$/, '').replace(/^www\./, '')

/**
 * Accepts only plain http(s) links to a host under .gov.np. Anything that could disguise the
 * host (credentials, ports, escapes, non-ASCII or punycode labels) is refused.
 */
export function parseGovLink(input: unknown): GovLink {
  if (typeof input !== 'string') return { ok: false, error: 'invalid_url' }
  const raw = input.trim()
  if (!raw || raw.length > LIMITS.url) return { ok: false, error: 'invalid_url' }
  if (/[^\x21-\x7e]/.test(raw) || raw.includes('\\')) return { ok: false, error: /[^\p{ASCII}]/u.test(raw) ? 'not_gov_np' : 'invalid_url' }

  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(raw)
  let rest = raw
  if (scheme) {
    if (!/^https?$/i.test(scheme[1]) || !raw.slice(scheme[0].length).startsWith('//')) return { ok: false, error: 'invalid_url' }
    rest = raw.slice(scheme[0].length + 2)
  }
  const cut = rest.search(/[/?#]/)
  const authority = cut < 0 ? rest : rest.slice(0, cut)
  const tail = cut < 0 ? '' : rest.slice(cut)
  if (!authority) return { ok: false, error: 'invalid_url' }
  if (/[@:%]/.test(authority)) return { ok: false, error: 'not_gov_np' }

  const hostname = authority.toLowerCase().replace(/\.$/, '')
  const labels = hostname.split('.')
  if (hostname.length > 253 || !labels.every((l) => LABEL.test(l))) return { ok: false, error: 'invalid_url' }
  if (labels.some((l) => l.startsWith('xn--'))) return { ok: false, error: 'not_gov_np' }
  if (labels.length < 3 || labels.at(-1) !== 'np' || labels.at(-2) !== 'gov') return { ok: false, error: 'not_gov_np' }
  // www.gov.np is the bare suffix, not an office.
  if (hostKey(hostname) === 'gov.np') return { ok: false, error: 'not_gov_np' }

  let parsed: URL
  try {
    parsed = new URL(`https://${hostname}${tail}`)
  } catch {
    return { ok: false, error: 'invalid_url' }
  }
  if (parsed.hostname !== hostname || parsed.username || parsed.password || parsed.port) return { ok: false, error: 'not_gov_np' }

  const path = parsed.pathname.replace(/\/+$/, '')
  if (path && !/^(?:\/[A-Za-z0-9._~-]+)+$/.test(path)) return { ok: false, error: 'invalid_url' }
  return { ok: true, url: `https://${hostname}${path}`, host: hostKey(hostname) }
}

const INVISIBLE = /[\p{Cc}\u00ad\u200b\u200e\u200f\u202a-\u202e\u2060-\u206f\ufeff]/gu

/** Plain text with control and direction characters removed. Returns null when it is unusable. */
export function cleanText(input: unknown, max: number, { required = true, min = 2 } = {}): string | null {
  if (input == null || input === '') return required ? null : ''
  if (typeof input !== 'string' || input.length > max * 2) return null
  const text = input.normalize('NFC').replace(/[\r\n\t]/g, ' ').replace(INVISIBLE, '').replace(/\s+/g, ' ').trim()
  if (!text) return required ? null : ''
  if (text.length > max || text.length < min) return null
  if (/[<>]/.test(text)) return null
  if (/(?:https?:|www\.|\b[a-z0-9-]+\.(?:com|net|org|xyz|ru|io|info|top|site|online|shop|click|link)\b)/i.test(text)) return null
  if (!/[\p{L}\p{N}]/u.test(text)) return null
  return text
}

export const isCategory = (v: unknown): v is Category => CATEGORIES.includes(v as Category)
export const isVerification = (v: unknown): v is Verification => VERIFICATIONS.includes(v as Verification)

export const APPROVED_PREFIX = 'sub-'
export const approvedId = (id: number) => `${APPROVED_PREFIX}${id}`
