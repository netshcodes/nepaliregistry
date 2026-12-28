import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { useApp } from '../state'
import { hostOf, portals, type Category, type Portal } from '../data/portals'
import { search } from '../lib/fuzzy'
import { categoryLabel, num } from '../i18n'
import { Icon } from './Icons'
import { EASE_OUT, spring } from '../lib/motion'

type Tab = 'all' | Category | 'bookmarked'
const TABS: Tab[] = ['all', 'ministry', 'service', 'constitutional', 'province', 'bookmarked']

export function Directory({ standalone = false }: { standalone?: boolean }) {
  const { t, lang, bookmarks, index } = useApp()
  const [tab, setTab] = useState<Tab>('all')
  const [filter, setFilter] = useState('')
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const gridRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    const onTab = (e: Event) => setTab((e as CustomEvent<Tab>).detail)
    const fromHash = () => {
      const hash = window.location.hash.slice(1) as Tab
      if (!TABS.includes(hash)) return
      setTab(hash)
      document.getElementById('directory')?.scrollIntoView({ behavior: 'smooth' })
    }
    fromHash()
    window.addEventListener('nr:tab', onTab)
    window.addEventListener('hashchange', fromHash)
    return () => {
      window.removeEventListener('nr:tab', onTab)
      window.removeEventListener('hashchange', fromHash)
    }
  }, [])

  const filtered = useMemo(() => {
    if (!filter.trim()) return portals
    const hits = search(index, filter, portals.length)
    return hits.map((h) => h.portal)
  }, [filter, index])

  const counts = useMemo(() => {
    const c: Record<Tab, number> = { all: filtered.length, ministry: 0, service: 0, constitutional: 0, province: 0, bookmarked: 0 }
    for (const p of filtered) {
      c[p.category]++
      if (bookmarks.has(p.id)) c.bookmarked++
    }
    return c
  }, [filtered, bookmarks])

  const visible = useMemo(
    () =>
      filtered.filter((p) => (tab === 'all' ? true : tab === 'bookmarked' ? bookmarks.has(p.id) : p.category === tab)),
    [filtered, tab, bookmarks],
  )

  const tabLabel = (x: Tab) =>
    x === 'all' ? t('all') : x === 'bookmarked' ? t('bookmarked') : categoryLabel[x][lang]
  const tabAlt = (x: Tab) => (x === 'all' || x === 'bookmarked' || lang === 'ne' ? null : categoryLabel[x].ne)

  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    let next = -1
    if (e.key === 'ArrowRight') next = (i + 1) % TABS.length
    else if (e.key === 'ArrowLeft') next = (i - 1 + TABS.length) % TABS.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = TABS.length - 1
    if (next < 0) return
    e.preventDefault()
    setTab(TABS[next])
    tabRefs.current[next]?.focus()
  }

  return (
    <section className={`section directory${standalone ? ' standalone' : ''}`} id="directory" aria-labelledby={standalone ? 'page-title' : 'dir-title'}>
      {!standalone && (
        <div className="section-head" data-reveal>
          <h2 id="dir-title" className="display-md">{t('registry')}</h2>
          <p className="section-sub">
            <strong>{num(portals.length, lang)}</strong> {t('registrySub')}
          </p>
        </div>
      )}

      <div className="dir-controls">
        <div className="tabs" role="tablist" aria-label={t('navDirectory')}>
          {TABS.map((x, i) => {
            const selected = tab === x
            return (
              <button
                key={x}
                ref={(el) => {
                  tabRefs.current[i] = el
                }}
                id={`tab-${x}`}
                role="tab"
                type="button"
                aria-selected={selected}
                aria-controls="dir-panel"
                tabIndex={selected ? 0 : -1}
                className={selected ? 'tab active' : 'tab'}
                onClick={() => setTab(x)}
                onKeyDown={(e) => onTabKey(e, i)}
              >
                {selected && <m.span layoutId="tab-thumb" className="tab-thumb" transition={spring.snappy} />}
                <span className="tab-content">
                  {x === 'bookmarked' && <Icon name="bookmark" size={15} />}
                  <span>{tabLabel(x)}</span>
                  {tabAlt(x) && <span className="tab-alt ne">{tabAlt(x)}</span>}
                  <span className="tab-count">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <m.span
                        key={counts[x]}
                        initial={{ y: 8, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -8, opacity: 0 }}
                        transition={{ duration: 0.22, ease: EASE_OUT }}
                      >
                        {num(counts[x], lang)}
                      </m.span>
                    </AnimatePresence>
                  </span>
                </span>
              </button>
            )
          })}
        </div>
        <label className="filter">
          <span className="sr-only">{t('filterLabel')}</span>
          <Icon name="search" size={18} />
          <input
            type="search"
            value={filter}
            placeholder={t('filterPlaceholder')}
            onChange={(e) => setFilter(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                gridRef.current?.querySelector<HTMLElement>('.card-link')?.focus()
              }
            }}
          />
        </label>
      </div>

      <div id="dir-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {standalone && <h2 className="sr-only">{tabLabel(tab)}</h2>}
        <p className="sr-only" aria-live="polite">
          {num(visible.length, lang)} {t(visible.length === 1 ? 'resultCount' : 'resultsCount')}
        </p>
        {visible.length === 0 ? (
          <m.p className="dir-empty" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
            {tab === 'bookmarked' && !filter ? t('noBookmarks') : t('noMatches')}
          </m.p>
        ) : (
          <ul className="grid" ref={gridRef} role="list" onKeyDown={(e) => gridKeys(e, gridRef.current)}>
            <AnimatePresence mode="popLayout" initial={false}>
              {visible.map((p, i) => (
                <Card key={p.id} portal={p} order={i} />
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </section>
  )
}

function gridKeys(e: React.KeyboardEvent, grid: HTMLUListElement | null) {
  if (!grid || !(e.target as HTMLElement).classList.contains('card-link')) return
  const links = [...grid.querySelectorAll<HTMLElement>('.card-link')]
  const i = links.indexOf(e.target as HTMLElement)
  if (i < 0) return
  const top = links[0].getBoundingClientRect().top
  const firstOfRow2 = links.findIndex((l) => l.getBoundingClientRect().top > top + 4)
  const perRow = firstOfRow2 === -1 ? links.length : firstOfRow2
  const moves: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: perRow, ArrowUp: -perRow }
  if (e.key in moves) {
    const next = links[i + moves[e.key]]
    if (next) {
      e.preventDefault()
      next.focus()
    }
  } else if (e.key === 'Home' || e.key === 'End') {
    e.preventDefault()
    links[e.key === 'Home' ? 0 : links.length - 1].focus()
  }
}

const Card = memo(function Card({ portal: p, order }: { portal: Portal; order: number }) {
  const { t, lang, bookmarks, toggleBookmark, copyUrl } = useApp()
  const marked = bookmarks.has(p.id)
  const primary = lang === 'ne' ? p.nameNe : p.nameEn
  const secondary = lang === 'ne' ? p.nameEn : p.nameNe
  const desc = lang === 'ne' ? p.descNe : p.descEn
  const host = hostOf(p.url)
  const status = p.verified === 'http' ? t('liveCheck') : t('dnsCheck')

  return (
    <m.li
      layout="position"
      className="card"
      initial={{ opacity: 0, y: 14, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1, transition: { ...spring.soft, delay: Math.min(order, 12) * 0.018 } }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.14 } }}
      transition={spring.soft}
    >
      <div className="card-top">
        <span className={`badge cat-${p.category}`}>{categoryLabel[p.category].short[lang]}</span>
        <span className={`status status-${p.verified}`} title={status}>
          <span className="sr-only">{status}</span>
        </span>
      </div>
      <h3 className={`card-name ${lang === 'ne' ? 'ne' : ''}`}>
        <a
          className="card-link"
          href={p.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-describedby={`desc-${p.id}`}
          onKeyDown={(e) => {
            if (e.metaKey || e.ctrlKey || e.altKey) return
            const k = e.key.toLowerCase()
            if (k === 'b') {
              e.preventDefault()
              toggleBookmark(p)
            } else if (k === 'c') {
              e.preventDefault()
              copyUrl(p)
            }
          }}
        >
          {primary}
          <span className="sr-only"> ({t('opensNewTab')})</span>
        </a>
      </h3>
      <p className={`card-alt ${lang === 'ne' ? '' : 'ne'}`} lang={lang === 'ne' ? 'en' : 'ne'}>{secondary}</p>
      <p className="card-desc" id={`desc-${p.id}`}>{desc}</p>
      <div className="card-foot">
        <span className="card-host">{host}</span>
        <div className="card-actions">
          <button
            type="button"
            className="icon-btn"
            aria-label={`${t('copyUrl')}: ${host}`}
            title={t('copyUrl')}
            onClick={() => copyUrl(p)}
          >
            <Icon name="copy" size={17} />
          </button>
          <m.button
            type="button"
            className={marked ? 'icon-btn bm on' : 'icon-btn bm'}
            aria-pressed={marked}
            aria-label={`${marked ? t('removeBookmark') : t('bookmark')}: ${p.nameEn}`}
            title={marked ? t('removeBookmark') : t('bookmark')}
            onClick={() => toggleBookmark(p)}
            whileTap={{ scale: 0.82 }}
            transition={spring.snappy}
          >
            <m.span
              key={String(marked)}
              initial={marked ? { scale: 0.4, rotate: -12 } : false}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 600, damping: 18 }}
              style={{ display: 'inline-flex' }}
            >
              <Icon name="bookmark" size={17} fill={marked ? 'currentColor' : 'none'} />
            </m.span>
          </m.button>
        </div>
      </div>
    </m.li>
  )
})
