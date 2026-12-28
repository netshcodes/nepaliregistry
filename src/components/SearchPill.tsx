import { useEffect, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { useApp } from '../state'
import { useModKey } from '../lib/platform'
import { Icon } from './Icons'
import { EASE_OUT } from '../lib/motion'

const EXAMPLES = ['passport', 'malpot', 'लोक सेवा', 'PAN', 'nagarikta', 'license', 'राहदानी', 'visa']

const isPrintable = (e: React.KeyboardEvent) => e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey

export interface LiveFilter {
  value: string
  onChange: (value: string) => void
}

/**
 * The centred pill search shown near the top of every page. It opens the command palette;
 * given `filter`, it is a real input that filters the page live and Enter opens the palette.
 */
export function SearchPill({ filter }: { filter?: LiveFilter }) {
  return <div className="search-pill-wrap">{filter ? <FilterPill filter={filter} /> : <PalettePill />}</div>
}

function PalettePill() {
  const { t, setPaletteOpen } = useApp()
  const modKey = useModKey()
  const [example, setExample] = useState(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setInterval(() => !document.hidden && setExample((i) => (i + 1) % EXAMPLES.length), 2600)
    return () => window.clearInterval(id)
  }, [])

  return (
    <button
      type="button"
      className="hero-search"
      aria-haspopup="dialog"
      onClick={() => setPaletteOpen(true)}
      onKeyDown={(e) => {
        if (isPrintable(e) && e.key !== ' ' && e.key !== '/') {
          e.preventDefault()
          setPaletteOpen(true, e.key)
        }
      }}
    >
      <Icon name="search" size={20} className="hero-search-icon" />
      <span className="sr-only">{`${t('searchLabel')} (${modKey} K)`}</span>
      <span className="hero-search-text" aria-hidden="true">
        {t('tryPrefix')}{' '}
        <span className="example-slot">
          <AnimatePresence mode="popLayout" initial={false}>
            <m.span
              key={EXAMPLES[example]}
              className="example"
              initial={{ y: '100%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              exit={{ y: '-100%', opacity: 0 }}
              transition={{ duration: 0.45, ease: EASE_OUT }}
            >
              “{EXAMPLES[example]}”
            </m.span>
          </AnimatePresence>
        </span>
      </span>
      <span className="hero-search-keys" aria-hidden="true">
        <kbd>/</kbd>
        <kbd>{modKey} K</kbd>
      </span>
      <span className="hero-search-go" aria-hidden="true">
        <Icon name="arrowRight" size={18} />
      </span>
    </button>
  )
}

function FilterPill({ filter }: { filter: LiveFilter }) {
  const { t, setPaletteOpen } = useApp()
  const modKey = useModKey()
  return (
    <div className="hero-search is-field">
      <Icon name="search" size={20} className="hero-search-icon" />
      <input
        type="search"
        className="hero-search-input"
        value={filter.value}
        placeholder={t('filterPlaceholder')}
        aria-label={t('filterLabel')}
        aria-description={t('filterHint')}
        enterKeyHint="search"
        onChange={(e) => filter.onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            setPaletteOpen(true, filter.value)
          } else if (e.key === 'ArrowDown') {
            e.preventDefault()
            document.querySelector<HTMLElement>('#directory .card-link')?.focus()
          }
        }}
      />
      <span className="hero-search-keys" aria-hidden="true">
        <kbd>{modKey} K</kbd>
      </span>
      <button type="button" className="hero-search-go" aria-label={t('searchLabel')} onClick={() => setPaletteOpen(true, filter.value)}>
        <Icon name="arrowRight" size={18} />
      </button>
    </div>
  )
}
