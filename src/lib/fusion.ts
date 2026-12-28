import { hostOf, portalById, portals, type Portal } from '../data/portals'
import { services as allServices, type Service } from '../data/services'
import type { Prediction } from './classifier/scorer'
import { normalize, searchAll, type buildIndex, type buildServiceIndex } from './fuzzy'
import { rootOffice } from './pages'

export interface Classifier {
  predict: (query: string, k: number) => Prediction[]
  /** Share of the query's n-grams the model knows, and how many distinct known n-grams there are. */
  coverage: (query: string) => { share: number; count: number }
}

export interface FusionOptions {
  /** Reciprocal rank fusion constant. */
  k: number
  wKw: number
  wMl: number
  /** The classifier is used only when its top prediction reaches this probability. */
  gate: number
  /** How many classifier predictions take part in the fusion. */
  depth: number
  /** Predictions below this probability are left out, so a confident query does not list noise. */
  floor: number
  /** Off-topic filter: the query needs this share of known n-grams, or this lead over the runner-up. */
  minShare: number
  minMargin: number
  /** Off-topic filter: a single known n-gram is not enough evidence. */
  minKnown: number
}

export const FUSION: FusionOptions = { k: 60, wKw: 1, wMl: 1, gate: 0.15, depth: 3, floor: 0.05, minShare: 0.2, minMargin: 0.46, minKnown: 2 }

const MIN_QUERY = 3

const officeIds = new Map(portals.map((p) => [p.id, rootOffice(p).id]))

/** The office a portal belongs to: subdomain portals belong to their parent office. */
export const officeOf = (portal: Portal): string => officeIds.get(portal.id) ?? portal.id

export interface SearchResult {
  services: Service[]
  offices: Portal[]
}

/** How strongly an exact match is pinned: names and acronyms first, then keywords. */
const NAME = 2
const KEYWORD = 1

function exactIndex<T>(entries: Array<[T, string, number]>): Map<string, Map<T, number>> {
  const index = new Map<string, Map<T, number>>()
  for (const [d, text, tier] of entries) {
    const key = normalize(text)
    if (!key) continue
    const hits = index.get(key) ?? new Map<T, number>()
    hits.set(d, Math.max(tier, hits.get(d) ?? 0))
    index.set(key, hits)
  }
  return index
}

const acronyms = (p: Portal) => {
  const host = hostOf(p.url).replace(/^www\./, '').split('.')[0]
  return /^[a-z]+$/.test(p.id) ? [p.id, host] : [host]
}

const exactServices = exactIndex<Service>(
  allServices.flatMap((s) => [
    [s, s.nameEn, NAME] as [Service, string, number],
    [s, s.nameNe, NAME] as [Service, string, number],
    ...s.keywords.map((k) => [s, k, KEYWORD] as [Service, string, number]),
  ]),
)

const exactOffices = exactIndex<Portal>([
  ...portals.flatMap((p) => [
    ...[p.nameEn, p.nameNe, ...acronyms(p)].map((t) => [p, t, NAME] as [Portal, string, number]),
    ...p.keywords.map((k) => [p, k, KEYWORD] as [Portal, string, number]),
  ]),
  ...allServices.flatMap((s) => {
    const office = portalById.get(s.office)
    return office ? [s.nameEn, s.nameNe, ...s.keywords].map((t) => [office, t, KEYWORD] as [Portal, string, number]) : []
  }),
])

function rrf<T>(
  keyword: T[],
  extra: T[],
  office: (d: T) => string | undefined,
  mlRank: Map<string, number>,
  pinned: Map<T, number> | undefined,
  o: FusionOptions,
): T[] {
  const scored = [...keyword, ...extra].map((d, i) => {
    const kw = i < keyword.length ? o.wKw / (o.k + i + 1) : 0
    const id = office(d)
    const rank = id === undefined ? undefined : mlRank.get(id)
    const ml = rank === undefined ? 0 : o.wMl / (o.k + rank)
    return { d, i, score: kw + ml, pin: pinned?.get(d) ?? 0 }
  })
  // Exact matches lead. Ties keep the keyword order, with classifier-only candidates after keyword hits.
  return scored.sort((a, b) => b.pin - a.pin || b.score - a.score || a.i - b.i).map((x) => x.d)
}

/** The classifier's predictions for a query, or null when it should not influence the results. */
export function gatedPredictions(classifier: Classifier, query: string, options: FusionOptions = FUSION): Prediction[] | null {
  if (normalize(query).replace(/ /g, '').length < MIN_QUERY) return null
  const predictions = classifier.predict(query, Math.max(2, options.depth)).filter((p) => portalById.has(p.office))
  if (!predictions.length || predictions[0].score < options.gate) return null
  const { share, count } = classifier.coverage(query)
  const margin = predictions[0].score - (predictions[1]?.score ?? 0)
  if (count < options.minKnown || (share < options.minShare && margin < options.minMargin)) return null
  return predictions.slice(0, options.depth).filter((p) => p.score >= options.floor)
}

/**
 * Services and offices for a query. Without a classifier this is the keyword order: offices that
 * run a matched service first, then the other matches. With one, exact matches are pinned on top
 * and confident classifier predictions are fused in.
 */
export function searchFused(
  index: ReturnType<typeof buildIndex>,
  serviceIndex: ReturnType<typeof buildServiceIndex>,
  query: string,
  limits: { offices: number; services: number },
  classifier?: Classifier | null,
  options: FusionOptions = FUSION,
): SearchResult {
  const found = searchAll(index, serviceIndex, query, limits)
  const services = found.services.map((h) => h.service)
  const lead = services.map((s) => portalById.get(s.office)).filter((p): p is Portal => !!p)
  const offices = [...new Set([...lead, ...found.offices.map((h) => h.portal)])]

  if (!classifier) return { services, offices }
  const phrase = normalize(query)
  let pinned = exactOffices.get(phrase)
  // Approved visitor submissions are not in the built-in registry, so match them here.
  for (const { portal } of found.offices) {
    if (portalById.has(portal.id)) continue
    const tier = [portal.nameEn, portal.nameNe].some((t) => normalize(t) === phrase)
      ? NAME
      : portal.keywords.some((k) => normalize(k) === phrase) ? KEYWORD : 0
    if (tier) pinned = new Map(pinned).set(portal, tier)
  }
  const kept = gatedPredictions(classifier, query, options) ?? []
  if (!kept.length && !pinned) return { services, offices }

  const mlRank = new Map(kept.map((p, i) => [p.office, i + 1]))
  const listed = new Set(offices)
  const missing = pinned ? [...pinned.keys()].filter((p) => !listed.has(p)) : []
  const present = new Set([...offices, ...missing].map(officeOf))
  const extra = [...missing, ...kept.filter((p) => !present.has(p.office)).map((p) => portalById.get(p.office)!)]
  const serviceOffice = (s: Service) => officeIds.get(s.office)
  return {
    services: rrf(services, [], serviceOffice, mlRank, exactServices.get(phrase), options),
    offices: rrf(offices, extra, officeOf, mlRank, pinned, options),
  }
}
