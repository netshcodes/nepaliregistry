import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App'
import { ROUTES, TITLES, type Route } from './lib/router'

export { ROUTES, TITLES }

export function render(route: Route) {
  return renderToString(
    <StrictMode>
      <App hydrating route={route} />
    </StrictMode>,
  )
}
