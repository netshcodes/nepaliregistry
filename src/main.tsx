import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/instrument-sans/wght.css'
import '@fontsource-variable/newsreader/wght.css'
import '@fontsource-variable/noto-sans-devanagari/wght.css'
import '@fontsource-variable/noto-serif-devanagari/wght.css'
import './styles.css'
import App from './App'
import { detailSlug } from './lib/router'
import { redirectTarget } from './lib/pages'
import { langFromPath, localizeHref } from './lib/langPath'

const container = document.getElementById('root')!
const prerendered = container.hasAttribute('data-prerendered')
const incoming = detailSlug(location.pathname)
const moved = incoming ? redirectTarget(incoming) : null
if (moved) history.replaceState(null, '', localizeHref(moved, langFromPath(location.pathname) ?? (document.documentElement.lang === 'ne' ? 'ne' : 'en')))
const path = location.pathname.replace(/\/+$/, '') || '/'
// Unknown URLs may be served the 404 document. Hydrating mismatched markup would flash the wrong page.
const routeMatches = (container.dataset.route || '/') === path
const pageLang = container.dataset.lang === 'ne' ? 'ne' : 'en'
// Hydrate only when the prerendered language matches the visitor. A stored Nepali preference on an
// English URL still gets a fresh client render, which is what the previous build did.
const canHydrate = prerendered && routeMatches && document.documentElement.lang === pageLang

if (canHydrate) {
  hydrateRoot(
    container,
    <StrictMode>
      <App hydrating />
    </StrictMode>,
  )
  // The hide rule is only for the pre-hydration flash. Leaving the marker on means the first
  // switch to Nepali sets html lang=ne and hides the whole app.
  container.removeAttribute('data-prerendered')
} else {
  container.removeAttribute('data-prerendered')
  createRoot(container).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
  document.documentElement.removeAttribute('data-route-miss')
}
