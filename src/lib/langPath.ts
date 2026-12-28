import type { Lang } from '../i18n'

/** Strip a trailing slash, keeping `/` for the homepage. */
export function barePath(pathname: string): string {
  return pathname.replace(/\/+$/, '') || '/'
}

/** Nepali pages live under `/ne`. English pages keep the unprefixed path. */
export function langFromPath(pathname: string): Lang | null {
  const path = barePath(pathname)
  if (path === '/ne' || path.startsWith('/ne/')) return 'ne'
  return null
}

/** `/ne/registry/nrb` → `/registry/nrb`; `/ne` → `/`. */
export function logicalPath(pathname: string): string {
  const path = barePath(pathname)
  if (path === '/ne') return '/'
  if (path.startsWith('/ne/')) return path.slice(3) || '/'
  return path
}

/** Public path for a logical route in `lang`. */
export function localizedPath(logical: string, lang: Lang): string {
  const path = logical === '/' ? '/' : logical.startsWith('/') ? logical : `/${logical}`
  if (lang !== 'ne') return path
  return path === '/' ? '/ne' : `/ne${path}`
}

/**
 * Prefix an in-app href for the active language. Hash-only links, external URLs
 * and already-localized paths are left alone.
 */
export function localizeHref(href: string, lang: Lang): string {
  if (!href || href.startsWith('#') || /^[a-z][a-z0-9+.-]*:/i.test(href)) return href
  const hashAt = href.indexOf('#')
  const hash = hashAt >= 0 ? href.slice(hashAt) : ''
  const path = hashAt >= 0 ? href.slice(0, hashAt) : href
  if (!path) return href
  const logical = logicalPath(path.startsWith('/') ? path : `/${path}`)
  const localized = localizedPath(logical, lang)
  if (logical === '/' && hash) return lang === 'ne' ? `/ne${hash}` : `/${hash}`
  return localized + hash
}
