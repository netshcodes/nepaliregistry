import type { Portal } from '../data/portals'
import { hostOf } from '../data/portals'
import type { Service } from '../data/services'

const DEVANAGARI = /[\u0900-\u097F]/
const NON_WORD = new RegExp('[^a-z0-9\\u0900-\\u097F]+', 'g')

export function normalize(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(NON_WORD, ' ')
    .trim()
}

/**
 * Collapses spelling variants so "rahadani", "raahadani" and "rahdani", or
 * "chhatravritti" and "catrabriti", land on the same key. Devanagari input
 * folds long/short vowel signs and nasal marks people commonly mix up.
 */
export function fold(token: string): string {
  if (DEVANAGARI.test(token)) {
    return token
      .replace(/\u093C/g, '')
      .replace(/\u0940/g, '\u093F')
      .replace(/\u0942/g, '\u0941')
      .replace(/\u0901/g, '\u0902')
      .replace(/\u0908/g, '\u0907')
      .replace(/\u090A/g, '\u0909')
  }
  return token
    .replace(/chh|ch/g, 'c')
    .replace(/sh/g, 's')
    .replace(/([kgtdpbj])h/g, '$1')
    .replace(/ce/g, 'se')
    .replace(/[vw]/g, 'b')
    .replace(/z/g, 'j')
    .replace(/q/g, 'k')
    .replace(/ee/g, 'i')
    .replace(/oo/g, 'u')
    .replace(/(.)\1+/g, '$1')
}

function editDistance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1
  const prev2 = new Array<number>(b.length + 1).fill(0)
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    let rowMin = i
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1)
      cur[j] = v
      if (v < rowMin) rowMin = v
    }
    if (rowMin > max) return max + 1
    prev2.splice(0, prev2.length, ...prev)
    prev = cur
  }
  return prev[b.length]
}

interface Field {
  phrase: string
  folded: string
  tokens: string[]
  weight: number
}

interface Indexed {
  portal: Portal
  fields: Field[]
}

interface ServiceIndexed {
  service: Service
  fields: Field[]
}

const makeField = (text: string, weight: number): Field => {
  const phrase = normalize(text)
  const tokens = phrase.split(' ').filter(Boolean).map(fold)
  return { phrase, folded: tokens.join(' '), tokens, weight }
}

const HOST_WEIGHT = 0.85

export function buildIndex(portals: Portal[]): Indexed[] {
  return portals.map((portal) => ({
    portal,
    fields: [
      ...portal.keywords.map((k) => makeField(k, 1)),
      makeField(portal.nameEn, 0.9),
      makeField(portal.nameNe, 0.9),
      makeField(hostOf(portal.url), HOST_WEIGHT),
      makeField(hostOf(portal.url).replace(/^www\./, '').replace(/\.(gov|org)\.np$|\.org$/, ''), HOST_WEIGHT),
      makeField(portal.descEn, 0.35),
      makeField(portal.descNe, 0.35),
    ],
  }))
}

export function buildServiceIndex(services: Service[]): ServiceIndexed[] {
  return services.map((service) => ({
    service,
    fields: [
      ...service.keywords.map((k) => makeField(k, 1)),
      makeField(service.nameEn, 0.9),
      makeField(service.nameNe, 0.9),
      makeField(hostOf(service.url), HOST_WEIGHT),
    ],
  }))
}

/** Words that carry no meaning in a search such as "renewal of my passport". */
const FILLER = new Set(['a', 'an', 'and', 'for', 'how', 'i', 'in', 'my', 'of', 'on', 'the', 'to', 'do', 'can'])

/** English endings that join related forms: renew/renewal, election/elections. */
const SUFFIXES = ['ation', 'ment', 'ing', 'ers', 'ial', 'ion', 'ist', 'ism', 'es', 'ed', 'al', 'er', 's', 'd', 'e']

/** Endings that swap on the same root: finance/financial, medical/medicine, tourism/tourist. */
const SWAPS = [['ce', 'cial'], ['cal', 'cine'], ['ism', 'ist']].map(([x, y]) => [fold(x), fold(y)])

function stemOf(token: string): string {
  for (const suffix of SUFFIXES) {
    if (token.endsWith(suffix) && token.length - suffix.length >= 5) return token.slice(0, -suffix.length)
  }
  return token
}

/** True when two folded words share a stem and differ only by a common ending. */
function sameStem(q: string, t: string): boolean {
  if (q.length < 5 || t.length < 5 || q[0] !== t[0] || DEVANAGARI.test(q)) return false
  const [short, long] = q.length <= t.length ? [q, t] : [t, q]
  if (long.startsWith(short)) return SUFFIXES.includes(long.slice(short.length))
  if (stemOf(q) === stemOf(t)) return true
  for (const [x, y] of SWAPS) {
    if (q.endsWith(x) && t.endsWith(y) && q.length - x.length >= 4 && q.slice(0, -x.length) === t.slice(0, -y.length)) return true
    if (q.endsWith(y) && t.endsWith(x) && q.length - y.length >= 4 && q.slice(0, -y.length) === t.slice(0, -x.length)) return true
  }
  return false
}

const startsWord = (hay: string, needle: string) => hay.startsWith(needle) || hay.includes(' ' + needle)

interface Query {
  phrase: string
  folded: string
  tokens: string[]
}

function parseQuery(query: string): Query | null {
  const phrase = normalize(query)
  if (!phrase) return null
  const words = phrase.split(' ')
  const kept = words.filter((w) => !FILLER.has(w))
  const tokens = (kept.length ? kept : words).map(fold)
  return { phrase, folded: words.map(fold).join(' '), tokens }
}

/** How well one query word matches a field: 0 to 1, and whether the match was literal. */
function tokenScore(q: string, field: Field): { score: number; literal: boolean } {
  let best = 0
  let literal = false
  const description = field.weight < 0.5
  for (const t of field.tokens) {
    let s = 0
    let exact = true
    if (t === q) s = 1
    else if (q.length >= 2 && t.startsWith(q)) s = 0.86 - Math.min(0.2, (t.length - q.length) * 0.02)
    else if (sameStem(q, t)) s = 0.8
    else if (q.length >= 5 && t.includes(q)) {
      // Host names run words together, as in nepalconsular.gov.np.
      exact = field.weight === HOST_WEIGHT && q.length >= 6
      s = exact ? 0.6 : 0.5
    } else if (!description && q.length >= 5 && (t[0] === q[0] || (t[0] === q[1] && t[1] === q[0]))) {
      const max = q.length >= 9 ? 2 : 1
      const d = Math.min(editDistance(q, t, max), t.length > q.length ? editDistance(q, t.slice(0, q.length), max) : max + 1)
      if (d <= max) {
        s = 0.62 - d * 0.12
        exact = false
      }
    }
    if (s > best) {
      best = s
      literal = exact
    }
    if (best === 1) break
  }
  return { score: best * field.weight, literal }
}

interface Scored {
  score: number
  literal: boolean
}

/** Null when the query does not match; otherwise the phrase bonus plus the average token score. */
function scoreFields(fields: Field[], q: Query): Scored | null {
  let phraseBonus = 0
  for (const f of fields) {
    let b = 0
    if (f.phrase === q.phrase || f.folded === q.folded) b = 120
    else if (q.phrase.length >= 2 && (f.phrase.startsWith(q.phrase) || f.folded.startsWith(q.folded))) b = 80
    else if (q.phrase.length >= 3 && (startsWord(f.phrase, q.phrase) || startsWord(f.folded, q.folded))) b = 50
    phraseBonus = Math.max(phraseBonus, b * f.weight)
  }
  let tokenTotal = 0
  let literal = true
  for (const qt of q.tokens) {
    let best = 0
    let bestLiteral = false
    for (const f of fields) {
      const r = tokenScore(qt, f)
      best = Math.max(best, r.score)
      if (r.literal && r.score >= 0.2) bestLiteral = true
    }
    if (best < 0.2 && phraseBonus === 0) return null
    if (!bestLiteral) literal = false
    tokenTotal += best
  }
  const score = phraseBonus + (tokenTotal / q.tokens.length) * 60
  return score > 18 ? { score, literal: literal || phraseBonus >= 40 } : null
}

export interface Match {
  portal: Portal
  score: number
  literal: boolean
}

export interface ServiceMatch {
  service: Service
  score: number
  literal: boolean
}

/**
 * When the query matches some entry literally, entries that only match through a typo or a
 * fragment inside another word are dropped. Typo tolerance stays for queries with no literal hit.
 */
function keepRelevant<T extends Scored>(results: T[], literalElsewhere = false): T[] {
  const strong = literalElsewhere || results.some((r) => r.literal && r.score >= 40)
  return strong ? results.filter((r) => r.literal) : results
}

function rankOffices(index: Indexed[], q: Query): Match[] {
  const results: Match[] = []
  for (const entry of index) {
    const r = scoreFields(entry.fields, q)
    if (r) results.push({ portal: entry.portal, ...r })
  }
  return results.sort((a, b) => b.score - a.score || a.portal.nameEn.localeCompare(b.portal.nameEn))
}

function rankServices(index: ServiceIndexed[], q: Query): ServiceMatch[] {
  const results: ServiceMatch[] = []
  for (const entry of index) {
    const r = scoreFields(entry.fields, q)
    if (r) results.push({ service: entry.service, ...r })
  }
  return results.sort((a, b) => b.score - a.score || a.service.nameEn.localeCompare(b.service.nameEn))
}

export function search(index: Indexed[], query: string, limit = 50): Match[] {
  const q = parseQuery(query)
  return q ? keepRelevant(rankOffices(index, q)).slice(0, limit) : []
}

/** Same scoring as office search, so "driving license renewal" finds the licence service by its keywords. */
export function searchServices(index: ServiceIndexed[], query: string, limit = 20): ServiceMatch[] {
  const q = parseQuery(query)
  return q ? keepRelevant(rankServices(index, q)).slice(0, limit) : []
}

/** Services and offices for one query, judged together so a typo-only hit in either list is dropped. */
export function searchAll(
  index: Indexed[],
  serviceIndex: ServiceIndexed[],
  query: string,
  limits: { offices: number; services: number },
): { offices: Match[]; services: ServiceMatch[] } {
  const q = parseQuery(query)
  if (!q) return { offices: [], services: [] }
  const offices = rankOffices(index, q)
  const services = rankServices(serviceIndex, q)
  const strong = [...offices, ...services].some((r) => r.literal && r.score >= 40)
  return {
    offices: keepRelevant(offices, strong).slice(0, limits.offices),
    services: keepRelevant(services, strong).slice(0, limits.services),
  }
}

/** Character ranges in `text` matching any query token, for highlighting. */
export function highlightRanges(text: string, query: string): Array<[number, number]> {
  const lower = text.toLowerCase()
  const ranges: Array<[number, number]> = []
  for (const t of normalize(query).split(' ').filter((x) => x.length >= 2)) {
    let from = 0
    let i: number
    while ((i = lower.indexOf(t, from)) !== -1) {
      ranges.push([i, i + t.length])
      from = i + t.length
    }
  }
  ranges.sort((a, b) => a[0] - b[0])
  const merged: Array<[number, number]> = []
  for (const r of ranges) {
    const last = merged[merged.length - 1]
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1])
    else merged.push([...r])
  }
  return merged
}
