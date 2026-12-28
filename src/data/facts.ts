/**
 * Facts about an office or a service that a reader needs before applying: required documents,
 * fees and processing time. Each fact is shown only when it has a source.
 *
 * `sourceUrl` is the official page the fact was read from, and `checkedOn` is the date that
 * page was read, as YYYY-MM-DD. A fact missing either is treated as unpublished.
 *
 * Keys are an office id, a service slug, or a subdomain portal id. Service and subdomain
 * facts are shown on the office page that lists that service.
 * The lists are empty until research records a source. Do not add a value without one.
 * A section with no sourced fact is omitted from the office page.
 */
export interface SourcedFact {
  valueEn: string
  valueNe: string
  sourceUrl: string
  checkedOn: string
}

export interface PageFacts {
  documents: SourcedFact[]
  fees: SourcedFact[]
  processingTime: SourcedFact[]
}

export const facts: Record<string, PageFacts> = {}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

/** Facts that have both a source URL and a checked date. Anything else stays unpublished. */
export function publishedFacts(slug: string, field: keyof PageFacts): SourcedFact[] {
  const list = facts[slug]?.[field] ?? []
  return list.filter((f) => f.sourceUrl.startsWith('http') && ISO_DATE.test(f.checkedOn) && f.valueEn.trim() && f.valueNe.trim())
}
