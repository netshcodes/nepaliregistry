import { portalById, portals, type Portal } from '../data/portals'
import type { Service } from '../data/services'
import type { Prediction } from './classifier/scorer'
import { normalize, searchAll, type buildIndex, type buildServiceIndex } from './fuzzy'
import { rootOffice } from './pages'

export type Predict = (query: string, k: number) => Prediction[]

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
}

export const FUSION: FusionOptions = { k: 60, wKw: 1, wMl: 1, gate: 0.15, depth: 3, floor: 0.05 }

const MIN_QUERY = 3

const officeIds = new Map(portals.map((p) => [p.id, rootOffice(p).id]))

/** The office a portal belongs to: subdomain portals belong to their parent office. */
export const officeOf = (portal: Portal): string => officeIds.get(portal.id) ?? portal.id

export interface SearchResult {
  services: Service[]
  offices: Portal[]
}

function rrf<T>(keyword: T[], extra: T[], office: (d: T) => string | undefined, mlRank: Map<string, number>, o: FusionOptions): T[] {
  const scored = [...keyword, ...extra].map((d, i) => {
    const kw = i < keyword.length ? o.wKw / (o.k + i + 1) : 0
    const id = office(d)
    const rank = id === undefined ? undefined : mlRank.get(id)
    const ml = rank === undefined ? 0 : o.wMl / (o.k + rank)
    return { d, i, score: kw + ml }
  })
  // Ties keep the keyword order, with classifier-only candidates after keyword hits.
  return scored.sort((a, b) => b.score - a.score || a.i - b.i).map((x) => x.d)
}

/**
 * Services and offices for a query. Without a classifier, or below its confidence gate, this is
 * the keyword order: offices that run a matched service first, then the other matches.
 */
export function searchFused(
  index: ReturnType<typeof buildIndex>,
  serviceIndex: ReturnType<typeof buildServiceIndex>,
  query: string,
  limits: { offices: number; services: number },
  predict?: Predict | null,
  options: FusionOptions = FUSION,
): SearchResult {
  const found = searchAll(index, serviceIndex, query, limits)
  const services = found.services.map((h) => h.service)
  const lead = services.map((s) => portalById.get(s.office)).filter((p): p is Portal => !!p)
  const offices = [...new Set([...lead, ...found.offices.map((h) => h.portal)])]

  if (!predict || normalize(query).replace(/ /g, '').length < MIN_QUERY) return { services, offices }
  const predictions = predict(query, options.depth).filter((p) => portalById.has(p.office))
  if (!predictions.length || predictions[0].score < options.gate) return { services, offices }

  const kept = predictions.filter((p) => p.score >= options.floor)
  const mlRank = new Map(kept.map((p, i) => [p.office, i + 1]))
  const present = new Set(offices.map(officeOf))
  const extra = kept.filter((p) => !present.has(p.office)).map((p) => portalById.get(p.office)!)
  const serviceOffice = (s: Service) => officeIds.get(s.office)
  return {
    services: rrf(services, [], serviceOffice, mlRank, options),
    offices: rrf(offices, extra, officeOf, mlRank, options),
  }
}
