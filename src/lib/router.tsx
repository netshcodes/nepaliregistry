import { createContext, useCallback, useContext, useEffect, useState, type AnchorHTMLAttributes, type MouseEvent, type ReactNode } from 'react'
import { portalById } from '../data/portals'
import { canonicalSlug, redirectTarget } from './pages'

/** A page path: '/', '/method', '/registry/<office id>', or any other path (not found). */
export type Route = string
/** Pages with a fixed title; detail pages build theirs from the data. */
export const ROUTES = ['/', '/method'] as const

export const TITLES: Record<string, string> = {
  '/': 'Nepali Registry: every official Government of Nepal website, one search away',
  '/method': 'How it works: how the directory is verified · Nepali Registry',
  '/review': 'Review submissions · Nepali Registry',
}

export const NOT_FOUND_TITLE = 'Page not found · Nepali Registry'

/** "/registry/nrb/" -> "nrb"; null for any other path. */
export function detailSlug(path: string): string | null {
  const m = /^\/registry\/([^/]+)\/?$/.exec(path)
  return m ? decodeURIComponent(m[1]) : null
}

export function titleFor(path: string): string {
  if (TITLES[path]) return TITLES[path]
  const slug = detailSlug(path)
  const canonical = slug ? canonicalSlug(slug) : null
  const portal = canonical ? portalById.get(canonical) : undefined
  if (portal && canonical === slug) return `${portal.nameEn} · Nepali Registry`
  return NOT_FOUND_TITLE
}

export const detailHref = (slug: string) => `/registry/${slug}`

/** The registry used to be its own page; old links such as /registry#portal-nrb now land on the homepage section. */
export function legacyRegistryTarget(pathname: string, hash: string): string | null {
  if ((pathname.replace(/\/+$/, '') || '/') !== '/registry') return null
  return '/' + (hash && hash !== '#' ? hash : '#registry')
}

export function toRoute(pathname: string): Route {
  return pathname.replace(/\/+$/, '') || '/'
}

interface RouterState {
  route: Route
  navigate: (href: string) => void
}

const Ctx = createContext<RouterState>({ route: '/', navigate: () => {} })

export const useRouter = () => useContext(Ctx)

export function RouterProvider({ initial, children }: { initial?: Route; children: ReactNode }) {
  const [route, setRoute] = useState<Route>(() => initial ?? (typeof window === 'undefined' ? '/' : toRoute(window.location.pathname)))

  useEffect(() => {
    const slug = detailSlug(location.pathname)
    const moved = slug ? redirectTarget(slug) : null
    if (moved) {
      history.replaceState(null, '', moved)
      setRoute(toRoute(location.pathname))
    }
    const legacy = legacyRegistryTarget(location.pathname, location.hash)
    if (legacy) history.replaceState(null, '', legacy)
    const onPop = () => {
      const slug = detailSlug(location.pathname)
      const moved = slug ? redirectTarget(slug) : null
      if (moved) history.replaceState(null, '', moved)
      const back = legacyRegistryTarget(location.pathname, location.hash)
      if (back) history.replaceState(null, '', back)
      setRoute(toRoute(location.pathname))
      window.dispatchEvent(new HashChangeEvent('hashchange'))
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  useEffect(() => {
    document.title = titleFor(route)
    // Keep the canonical URL in step when moving between pages in place.
    const slug = detailSlug(route)
    const known = TITLES[route] || (slug && canonicalSlug(slug) === slug)
    const canonical = `https://nepaliregistry.com${known ? route : '/'}`
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', known ? canonical : 'https://nepaliregistry.com/')
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', known ? canonical : 'https://nepaliregistry.com/')
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', titleFor(route))
  }, [route])

  const navigate = useCallback((href: string) => {
    const url = new URL(href, window.location.href)
    const slug = detailSlug(url.pathname)
    const moved = slug ? redirectTarget(slug) : null
    if (moved) url.href = new URL(moved, url).href
    const legacy = legacyRegistryTarget(url.pathname, url.hash)
    if (legacy) url.href = new URL(legacy, url).href
    const next = toRoute(url.pathname)
    if (next === toRoute(window.location.pathname)) {
      // Same page: a new hash is a history entry, so Back returns to where the reader was.
      if (url.hash && url.hash !== location.hash) {
        history.pushState(null, '', url.pathname + url.hash)
        window.dispatchEvent(new HashChangeEvent('hashchange'))
      } else if (!url.hash) {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      } else {
        window.dispatchEvent(new HashChangeEvent('hashchange'))
      }
      return
    }
    history.pushState(null, '', url.pathname + url.hash)
    setRoute(next)
  }, [])

  return <Ctx.Provider value={{ route, navigate }}>{children}</Ctx.Provider>
}

/** An anchor that changes route in place; modified clicks and new tabs fall back to the browser. */
export function Link({ href, onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const { navigate } = useRouter()
  const onLinkClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || rest.target) return
    e.preventDefault()
    navigate(href)
  }
  return <a href={href} onClick={onLinkClick} {...rest} />
}
