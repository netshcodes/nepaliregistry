'use client'

import { useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'framer-motion'
import { Heart, Search, X } from 'lucide-react'
import { portalById, portals, type Category } from '@/data/portals'
import { categoryLabel, num } from '@/lib/i18n'
import { search } from '@/lib/fuzzy'
import { useApp } from '@/lib/store'
import { PortalCard } from './PortalCard'

type Tab = 'all' | Category | 'bookmarked'
const TABS: Tab[] = ['all', 'ministry', 'service', 'constitutional', 'province', 'bookmarked']

export function Directory() {
  const { t, lang, bookmarks, index, toggleBookmark, copyUrl } = useApp()
  const reduce = useReducedMotion()
  const [tab, setTab] = useState<Tab>('all')
  const [query, setQuery] = useState('')
  const gridRef = useRef<HTMLUListElement>(null)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  const matched = useMemo(() => (query.trim() ? search(index, query, portals.length).map((m) => m.portal) : portals), [index, query])

  const inTab = (id: string, cat: Category, which: Tab) =>
    which === 'all' ? true : which === 'bookmarked' ? bookmarks.has(id) : cat === which

  const counts = {} as Record<Tab, number>
  for (const which of TABS) counts[which] = matched.filter((p) => inTab(p.id, p.category, which)).length

  const visible = matched.filter((p) => inTab(p.id, p.category, tab))
  const label = (which: Tab) =>
    which === 'all' ? t('all') : which === 'bookmarked' ? t('bookmarked') : categoryLabel[which][lang]

  const onTabKey = (e: KeyboardEvent, i: number) => {
    const moves: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 }
    let next = -1
    if (e.key in moves) next = (i + moves[e.key] + TABS.length) % TABS.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = TABS.length - 1
    if (next < 0) return
    e.preventDefault()
    setTab(TABS[next])
    tabRefs.current[next]?.focus()
  }

  const onGridKey = (e: KeyboardEvent<HTMLUListElement>) => {
    const target = e.target as HTMLElement
    if (!target.classList.contains('card-link') || !gridRef.current) return
    const links = [...gridRef.current.querySelectorAll<HTMLElement>('.card-link')]
    const i = links.indexOf(target)
    if (i < 0) return
    const id = target.closest<HTMLElement>('[data-portal]')?.dataset.portal
    const portal = id ? portalById.get(id) : undefined
    if (portal && !e.metaKey && !e.ctrlKey && !e.altKey) {
      if (e.key === 'b' || e.key === 'B') {
        e.preventDefault()
        toggleBookmark(portal)
        return
      }
      if (e.key === 'c' || e.key === 'C') {
        e.preventDefault()
        void copyUrl(portal)
        return
      }
    }
    const top = links[0].getBoundingClientRect().top
    const firstOfRow2 = links.findIndex((l) => l.getBoundingClientRect().top > top + 8)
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

  const ne = lang === 'ne'

  return (
    <section id="registry" aria-labelledby="registry-title" className="mx-auto max-w-7xl scroll-mt-24 px-5 pb-28 pt-24 sm:px-8 md:pt-32">
      <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow flex items-center gap-3 font-mono text-[12px] uppercase tracking-[0.18em] text-brass-ink">
            <span aria-hidden="true">02</span>
            <span aria-hidden="true" className="h-px w-8 bg-brass" />
            {ne ? 'निर्देशिका' : 'Directory'}
          </p>
          <h2
            id="registry-title"
            className={ne ? 'mt-4 font-deva-display text-[clamp(36px,4.6vw,60px)] font-medium' : 'mt-4 font-display text-[clamp(44px,6vw,84px)] leading-[0.95] tracking-[-0.03em]'}
          >
            {t('registryTitle')}
            <span className="ml-4 align-top font-mono text-[15px] tracking-normal text-ink-3">{num(portals.length, lang)}</span>
          </h2>
          <p className="mt-4 max-w-lg text-[16px] leading-relaxed text-ink-2">{t('registrySub')}</p>
        </div>

        <label className="group relative flex h-12 w-full items-center gap-3 rounded-full border border-line bg-card pl-4 pr-2 shadow-[var(--shadow-card)] transition-[border-color,box-shadow] focus-within:border-crimson/60 focus-within:shadow-[0_0_0_4px_rgb(200_16_46/0.1)] lg:w-[380px]">
          <Search className="size-[18px] shrink-0 text-ink-3" aria-hidden="true" />
          <span className="sr-only">{t('filterLabel')}</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && query) {
                e.stopPropagation()
                setQuery('')
              }
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                gridRef.current?.querySelector<HTMLElement>('.card-link')?.focus()
              }
            }}
            placeholder={t('filterPlaceholder')}
            className="h-full flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-ink-3 [&::-webkit-search-cancel-button]:hidden"
            autoComplete="off"
            spellCheck={false}
          />
          {query && (
            <button type="button" onClick={() => setQuery('')} className="grid size-8 place-items-center rounded-full text-ink-3 hover:bg-tint hover:text-ink" aria-label="Clear filter">
              <X className="size-4" aria-hidden="true" />
            </button>
          )}
        </label>
      </div>

      <LayoutGroup id="registry">
        <div className="-mx-5 mt-10 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:px-0">
          <div role="tablist" aria-label={t('tabsLabel')} className="inline-flex min-w-max gap-1 rounded-full border border-line bg-card p-1.5 shadow-[var(--shadow-card)]">
            {TABS.map((which, i) => {
              const active = tab === which
              return (
                <button
                  key={which}
                  ref={(el) => {
                    tabRefs.current[i] = el
                  }}
                  type="button"
                  role="tab"
                  id={`tab-${which}`}
                  aria-selected={active}
                  aria-controls="registry-grid"
                  tabIndex={active ? 0 : -1}
                  onClick={() => setTab(which)}
                  onKeyDown={(e) => onTabKey(e, i)}
                  className={`relative flex h-10 items-center gap-2 rounded-full px-4 text-[14px] font-medium transition-colors duration-300 ${
                    active ? 'text-white' : 'text-ink-2 hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="tab-pill"
                      className="absolute inset-0 rounded-full bg-crimson shadow-[0_6px_18px_-8px_rgb(200_16_46/0.7)]"
                      transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="relative flex items-center gap-2">
                    {which === 'bookmarked' && <Heart className="size-3.5" fill={active ? 'currentColor' : 'none'} aria-hidden="true" />}
                    {label(which)}
                    <span className={`font-mono text-[11.5px] tabular-nums ${active ? 'text-white/80' : 'text-ink-3'}`}>{num(counts[which], lang)}</span>
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <p className="sr-only" aria-live="polite">
          {`${t('showing')} ${visible.length} ${t('of')} ${portals.length}`}
        </p>

        <div id="registry-grid" role="tabpanel" aria-labelledby={`tab-${tab}`} className="mt-8">
          {visible.length === 0 ? (
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-[22px] border border-dashed border-line-strong px-6 py-16 text-center text-[15px] text-ink-2"
            >
              {tab === 'bookmarked' && !query ? t('noBookmarks') : t('noMatches')}
            </motion.p>
          ) : (
            <motion.ul ref={gridRef} role="list" onKeyDown={onGridKey} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" layout={reduce ? false : true}>
              <AnimatePresence mode="popLayout" initial={false}>
                {visible.map((p) => (
                  <PortalCard key={p.id} portal={p} />
                ))}
              </AnimatePresence>
            </motion.ul>
          )}
        </div>
      </LayoutGroup>
    </section>
  )
}
