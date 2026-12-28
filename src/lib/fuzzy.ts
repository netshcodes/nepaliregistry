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

function isSubsequence(needle: string, hay: string): boolean {
  if (needle[0] !== hay[0]) return false
  let i = 0
  for (let j = 0; j < hay.length && i < needle.length; j++) if (hay[j] === needle[i]) i++
  return i === needle.length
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

export function buildIndex(portals: Portal[]): Indexed[] {
  return portals.map((portal) => ({
    portal,
    fields: [
      ...portal.keywords.map((k) => makeField(k, 1)),
      makeField(portal.nameEn, 0.9),
      makeField(portal.nameNe, 0.9),
      makeField(hostOf(portal.url), 0.85),
      makeField(hostOf(portal.url).replace(/^www\./, '').replace(/\.(gov|org)\.np$|\.org$/, ''), 0.85),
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
      makeField(hostOf(service.url), 0.85),
    ],
  }))
}

/** Same scoring as office search, so "driving license renewal" finds the licence service by its keywords. */
export function searchServices(index: ServiceIndexed[], query: string, limit = 20): Array<{ service: Service; score: number }> {
  const qPhrase = normalize(query)
  if (!qPhrase) return []
  const qTokens = qPhrase.split(' ').map(fold)
  const qFolded = qTokens.join(' ')
  const results: Array<{ service: Service; score: number }> = []
  for (const entry of index) {
    const score = scoreFields(entry.fields, qPhrase, qTokens, qFolded)
    if (score > 18) results.push({ service: entry.service, score })
  }
  return results.sort((a, b) => b.score - a.score || a.service.nameEn.localeCompare(b.service.nameEn)).slice(0, limit)
}

function tokenScore(q: string, field: Field): number {
  let best = 0
  for (const t of field.tokens) {
    let s = 0
    if (t === q) s = 1
    else if (q.length >= 2 && t.startsWith(q)) s = 0.86 - Math.min(0.2, (t.length - q.length) * 0.02)
    else if (q.length >= 3 && t.includes(q)) s = 0.6
    else if (q.length >= 4) {
      const max = q.length >= 7 ? 2 : 1
      const d = Math.min(editDistance(q, t, max), editDistance(q, t.slice(0, q.length), max))
      if (d <= max) s = 0.62 - d * 0.12
      else if (isSubsequence(q, t)) s = 0.3
    }
    if (s > best) best = s
    if (best === 1) break
  }
  return best * field.weight
}

export interface Match {
  portal: Portal
  score: number
}

/** 0 when the query does not match; otherwise the phrase bonus plus the average token score. */
function scoreFields(fields: Field[], qPhrase: string, qTokens: string[], qFolded: string): number {
  let phraseBonus = 0
  for (const f of fields) {
    let b = 0
    if (f.phrase === qPhrase || f.folded === qFolded) b = 120
    else if (qPhrase.length >= 2 && (f.phrase.startsWith(qPhrase) || f.folded.startsWith(qFolded))) b = 80
    else if (qPhrase.length >= 3 && (f.phrase.includes(qPhrase) || f.folded.includes(qFolded))) b = 50
    phraseBonus = Math.max(phraseBonus, b * f.weight)
  }
  let tokenTotal = 0
  let allMatched = true
  for (const qt of qTokens) {
    let best = 0
    for (const f of fields) best = Math.max(best, tokenScore(qt, f))
    if (best < 0.2) allMatched = false
    tokenTotal += best
  }
  if (!allMatched && phraseBonus === 0) return 0
  return phraseBonus + (tokenTotal / qTokens.length) * 60
}

export function search(index: Indexed[], query: string, limit = 50): Match[] {
  const qPhrase = normalize(query)
  if (!qPhrase) return []
  const qTokens = qPhrase.split(' ').map(fold)
  const qFolded = qTokens.join(' ')
  const results: Match[] = []

  for (const entry of index) {
    const score = scoreFields(entry.fields, qPhrase, qTokens, qFolded)
    if (score > 18) results.push({ portal: entry.portal, score })
  }

  return results.sort((a, b) => b.score - a.score || a.portal.nameEn.localeCompare(b.portal.nameEn)).slice(0, limit)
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
