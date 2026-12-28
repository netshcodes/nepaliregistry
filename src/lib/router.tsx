import { createContext, useCallback, useContext, useEffect, useState, type AnchorHTMLAttributes, type MouseEvent, type ReactNode } from 'react'

export type Route = '/' | '/method'
export const ROUTES: Route[] = ['/', '/method']

export const TITLES: Record<Route, string> = {
  '/': 'Nepali Registry: every official Government of Nepal website, one search away',
  '/method': 'How it works: how the directory is verified · Nepali Registry',
}

/** The registry used to be its own page; old links such as /registry#portal-nrb now land on the homepage section. */
export function legacyRegistryTarget(pathname: string, hash: string): string | null {
  if ((pathname.replace(/\/+$/, '') || '/') !== '/registry') return null
  return '/' + (hash && hash !== '#' ? hash : '#registry')
}

export function toRoute(pathname: string): Route {
  const path = pathname.replace(/\/+$/, '') || '/'
  return (ROUTES as string[]).includes(path) ? (path as Route) : '/'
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
    const legacy = legacyRegistryTarget(location.pathname, location.hash)
    if (legacy) history.replaceState(null, '', legacy)
    const onPop = () => {
      const back = legacyRegistryTarget(location.pathname, location.hash)
      if (back) history.replaceState(null, '', back)
      setRoute(toRoute(location.pathname))
      window.dispatchEvent(new HashChangeEvent('hashchange'))
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  useEffect(() => {
    document.title = TITLES[route]
  }, [route])

  const navigate = useCallback((href: string) => {
    const url = new URL(href, window.location.href)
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
