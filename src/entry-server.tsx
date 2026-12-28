import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App'
import { officePages, redirectSlugs, redirectTarget } from './lib/pages'
import { ROUTES, TITLES, titleFor, type Route } from './lib/router'
import { seoFor, seoHeadHtml } from './lib/seo'
import type { Lang } from './i18n'

export { ROUTES, TITLES, titleFor, redirectSlugs, redirectTarget, seoFor, seoHeadHtml }

/** Pages written to disk but kept out of the sitemap and search engines. */
export const PRIVATE_ROUTES: string[] = ['/review']

/** Every path written to disk: the two fixed pages, then one page per office. */
export const PRERENDER: string[] = [...ROUTES, ...officePages.map((p) => `/registry/${p.id}`)]

export function render(route: Route, lang: Lang = 'en') {
  return renderToString(
    <StrictMode>
      <App hydrating route={route} lang={lang} />
    </StrictMode>,
  )
}
