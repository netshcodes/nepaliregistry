import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/fraunces/wght.css'
import '@fontsource-variable/hanken-grotesk/wght.css'
import '@fontsource/martel/400.css'
import '@fontsource/martel/700.css'
import '@fontsource/mukta/400.css'
import '@fontsource/mukta/600.css'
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
} else {
  container.removeAttribute('data-prerendered')
  createRoot(container).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
