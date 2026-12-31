import { createContext, useCallback, useContext, useEffect, useState, type AnchorHTMLAttributes, type MouseEvent, type ReactNode } from 'react'
import { useApp } from '../state'
import { redirectTarget } from './pages'
import { langFromPath, localizeHref, logicalPath } from './langPath'
import { titleFor } from './seo'
import type { Lang } from '../i18n'

/** A page path: '/', '/method', '/registry/<office id>', or any other path (not found). */
export type Route = string
/** Pages with a fixed title; detail pages build theirs from the data. */
export const ROUTES = ['/', '/method', '/map'] as const

export const TITLES: Record<string, string> = {
  '/': 'Nepali Registry: every official Government of Nepal website, one search away',
  '/method': 'How it works: how the directory is verified · Nepali Registry',
  '/map': 'Local government map · Nepali Registry',
  '/review': 'Review submissions · Nepali Registry',
}

export const NOT_FOUND_TITLE = 'Page not found · Nepali Registry'

/** "/registry/nrb/" -> "nrb"; null for any other path. */
export function detailSlug(path: string): string | null {
  const m = /^\/registry\/([^/]+)\/?$/.exec(logicalPath(path))
  return m ? decodeURIComponent(m[1]) : null
}

export { titleFor }

export const detailHref = (slug: string) => `/registry/${slug}`

/** The registry used to be its own page; old links such as /registry#portal-nrb now land on the homepage section. */
export function legacyRegistryTarget(pathname: string, hash: string): string | null {
  if (logicalPath(pathname) !== '/registry') return null
  const lang = langFromPath(pathname) ?? 'en'
  const dest = '/' + (hash && hash !== '#' ? hash : '#registry')
  return localizeHref(dest, lang)
}

export function toRoute(pathname: string): Route {
  return logicalPath(pathname)
}

function activeLang(): Lang {
  if (typeof document !== 'undefined' && document.documentElement.lang === 'ne') return 'ne'
  if (typeof location !== 'undefined') return langFromPath(location.pathname) ?? 'en'
  return 'en'
}

interface RouterState {
  route: Route
  navigate: (href: string) => void
}

const Ctx = createContext<RouterState>({ route: '/', navigate: () => {} })

export const useRouter = () => useContext(Ctx)

function applyRedirects() {
  const slug = detailSlug(location.pathname)
  const moved = slug ? redirectTarget(slug) : null
  if (moved) history.replaceState(null, '', localizeHref(moved, langFromPath(location.pathname) ?? activeLang()))
  const legacy = legacyRegistryTarget(location.pathname, location.hash)
  if (legacy) history.replaceState(null, '', legacy)
}

export function RouterProvider({ initial, children }: { initial?: Route; children: ReactNode }) {
  const [route, setRoute] = useState<Route>(() => initial ?? (typeof window === 'undefined' ? '/' : toRoute(window.location.pathname)))

  useEffect(() => {
    applyRedirects()
    const onPop = () => {
      applyRedirects()
      setRoute(toRoute(location.pathname))
      window.dispatchEvent(new HashChangeEvent('hashchange'))
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const navigate = useCallback((href: string) => {
    const lang = activeLang()
    const url = new URL(localizeHref(href, lang), window.location.href)
    const slug = detailSlug(url.pathname)
    const moved = slug ? redirectTarget(slug) : null
    if (moved) url.href = new URL(localizeHref(moved, lang), url).href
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
  const { lang } = useApp()
  const localized = localizeHref(href, lang)
  const onLinkClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || rest.target) return
    e.preventDefault()
    navigate(href)
  }
  return <a href={localized} onClick={onLinkClick} {...rest} />
}
