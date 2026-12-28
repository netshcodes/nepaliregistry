import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App'
import { portals } from './data/portals'
import { services } from './data/services'
import { ROUTES, TITLES, titleFor, type Route } from './lib/router'

export { ROUTES, TITLES, titleFor }

/** Every path written to disk: the two fixed pages, then one page per office and per service. */
export const PRERENDER: string[] = [
  ...ROUTES,
  ...portals.map((p) => `/registry/${p.id}`),
  ...services.map((s) => `/registry/${s.slug}`),
]

export function render(route: Route) {
  return renderToString(
    <StrictMode>
      <App hydrating route={route} />
    </StrictMode>,
  )
}
