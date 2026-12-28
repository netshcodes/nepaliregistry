import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/instrument-sans/wght.css'
import '@fontsource-variable/newsreader/wght.css'
import '@fontsource-variable/noto-sans-devanagari/wght.css'
import '@fontsource-variable/noto-serif-devanagari/wght.css'
import './styles.css'
import App from './App'

const container = document.getElementById('root')!
const prerendered = container.hasAttribute('data-prerendered')
// The prerendered HTML is English; a visitor who chose Nepali gets a fresh client render instead.
const canHydrate = prerendered && document.documentElement.lang !== 'ne'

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
}
