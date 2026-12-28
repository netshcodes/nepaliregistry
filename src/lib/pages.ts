import { hostOf, portalById, portals, type Portal } from '../data/portals'
import { serviceBySlug, services, type Service } from '../data/services'

const bareHost = (url: string) => hostOf(url).replace(/^www\./, '').toLowerCase()

/** The registry office whose host is the parent domain of this portal, if that office is listed. */
export function parentOf(portal: Portal): Portal | undefined {
  const host = bareHost(portal.url)
  let best: Portal | undefined
  for (const other of portals) {
    if (other.id === portal.id) continue
    const parentHost = bareHost(other.url)
    if (host !== parentHost && host.endsWith('.' + parentHost)) {
      if (!best || parentHost.length > bareHost(best.url).length) best = other
    }
  }
  return best
}

/** Walk up to the office that owns the main domain. A subdomain has no page of its own. */
export function rootOffice(portal: Portal): Portal {
  let current = portal
  const seen = new Set<string>()
  while (!seen.has(current.id)) {
    seen.add(current.id)
    const parent = parentOf(current)
    if (!parent) return current
    current = parent
  }
  return current
}

/** Offices that get a /registry/<id> page. Subdomain portals are listed on the parent page. */
export const officePages = portals.filter((portal) => !parentOf(portal))

export function canonicalSlug(slug: string): string | null {
  const portal = portalById.get(slug)
  if (portal) return rootOffice(portal).id
  const service = serviceBySlug.get(slug)
  if (!service) return null
  const office = portalById.get(service.office)
  return office ? rootOffice(office).id : null
}

/** Old service and subdomain URLs land on the office page, or the registry if the office is missing. */
export function redirectTarget(slug: string): string | null {
  if (portalById.has(slug) && !parentOf(portalById.get(slug)!)) return null
  const canonical = canonicalSlug(slug)
  if (canonical && canonical !== slug) return `/registry/${canonical}`
  if (serviceBySlug.has(slug) || portalById.has(slug)) return '/#registry'
  return null
}

export function pageHref(slug: string): string {
  const canonical = canonicalSlug(slug)
  return canonical ? `/registry/${canonical}` : '/#registry'
}

export function servicesOn(officeId: string): Service[] {
  return services.filter((service) => {
    const office = portalById.get(service.office)
    return office ? rootOffice(office).id === officeId : false
  })
}

/** Subdomain portals of this office that are not already listed as a service on the same URL. */
export function sitesOn(officeId: string): Portal[] {
  const listed = new Set(servicesOn(officeId).map((service) => bareHost(service.url)))
  return portals.filter((portal) => portal.id !== officeId && rootOffice(portal).id === officeId && !listed.has(bareHost(portal.url)))
}

export const redirectSlugs = [...portals.map((portal) => portal.id), ...services.map((service) => service.slug)].filter(
  (slug) => redirectTarget(slug),
)
