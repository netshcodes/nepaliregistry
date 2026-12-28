import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App'
import { officePages, redirectSlugs, redirectTarget } from './lib/pages'
import { ROUTES, TITLES, titleFor, type Route } from './lib/router'

export { ROUTES, TITLES, titleFor, redirectSlugs, redirectTarget }

/** Every path written to disk: the two fixed pages, then one page per office. */
export const PRERENDER: string[] = [...ROUTES, ...officePages.map((p) => `/registry/${p.id}`)]

export function render(route: Route) {
  return renderToString(
    <StrictMode>
      <App hydrating route={route} />
    </StrictMode>,
  )
}
