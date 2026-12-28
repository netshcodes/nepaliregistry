'use client'

import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, CornerDownLeft, Heart, Search } from 'lucide-react'
import { hostOf, portalById, type Portal } from '@/data/portals'
import { tasks } from '@/data/tasks'
import { categoryLabel, num } from '@/lib/i18n'
import { highlightRanges, search } from '@/lib/fuzzy'
import { useApp } from '@/lib/store'
import { useFocusTrap } from '@/lib/useFocusTrap'

function Highlight({ text, query }: { text: string; query: string }) {
  const ranges = highlightRanges(text, query)
  if (!ranges.length) return <>{text}</>
  const out: ReactNode[] = []
  let last = 0
  ranges.forEach(([s, e], i) => {
    if (s > last) out.push(text.slice(last, s))
    out.push(
      <mark key={i} className="rounded-[3px] bg-crimson/15 px-px text-inherit">
        {text.slice(s, e)}
      </mark>,
    )
    last = e
  })
  out.push(text.slice(last))
  return <>{out}</>
}

export function CommandPalette() {
  const { paletteOpen, closePalette } = useApp()
  return <AnimatePresence>{paletteOpen && <Palette onClose={closePalette} />}</AnimatePresence>
}

function Palette({ onClose }: { onClose: () => void }) {
  const { t, lang, index, paletteSeed, bookmarks, toggleBookmark, copyUrl } = useApp()
  const reduce = useReducedMotion()
  const [query, setQuery] = useState(paletteSeed)
  const [active, setActive] = useState(0)
  const panelRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const listId = useId()
  const stableClose = useCallback(() => onClose(), [onClose])
  useFocusTrap(panelRef, true, stableClose)

  useEffect(() => {
    const input = inputRef.current
    input?.focus()
    input?.setSelectionRange(input.value.length, input.value.length)
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = prev
    }
  }, [])

  const items: Portal[] = useMemo(() => {
    if (!query.trim()) {
      const fromTasks = tasks.map((x) => portalById.get(x.portalId)!)
      const marked = [...bookmarks].map((id) => portalById.get(id)).filter((p): p is Portal => !!p && !fromTasks.includes(p))
      return [...marked, ...fromTasks]
    }
    return search(index, query, 12).map((hit) => hit.portal)
  }, [query, index, bookmarks])

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active])

  const openPortal = (p: Portal) => {
    window.open(p.url, '_blank', 'noopener,noreferrer')
    onClose()
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (!items.length) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => (i + 1) % items.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => (i - 1 + items.length) % items.length)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const p = items[active]
      if (!p) return
      if (e.shiftKey) void copyUrl(p)
      else if (e.altKey) toggleBookmark(p)
      else openPortal(p)
    }
  }

  const ne = lang === 'ne'
  const optionId = (i: number) => `${listId}-opt-${i}`
  const heading = query.trim()
    ? `${t('paletteResults')} · ${num(items.length, lang)} ${t(items.length === 1 ? 'result' : 'results')}`
    : bookmarks.size
      ? `${t('bookmarked')} · ${t('paletteTasks')}`
      : t('paletteTasks')

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-3 pt-[12vh] sm:px-6">
      <motion.div
        className="absolute inset-0 bg-[#060a18]/55 backdrop-blur-[6px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.18 } }}
        onClick={onClose}
        aria-hidden="true"
      />
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={t('paletteLabel')}
        initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: -18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: -8, transition: { duration: 0.14, ease: [0.4, 0, 1, 1] } }}
        transition={{ type: 'spring', stiffness: 420, damping: 32, mass: 0.9 }}
        style={{ transformOrigin: '50% 0%' }}
        className="relative w-full max-w-[680px] overflow-hidden rounded-[12px] border border-white/60 bg-card/[0.94] shadow-[0_40px_120px_-30px_rgb(6_10_24/0.6),0_0_0_1px_rgb(18_24_38/0.06)] backdrop-blur-2xl backdrop-saturate-150 dark:border-white/10 dark:bg-[#131824]/85"
      >
        <div aria-hidden="true" className="h-[3px] bg-[linear-gradient(90deg,#c8102e_0_50%,#1c3f94_50%_100%)]" />
        <div className="flex items-center gap-3 border-b border-line px-5">
          <Search className="size-5 shrink-0 text-ink-3" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={items.length ? optionId(active) : undefined}
            aria-label={t('paletteLabel')}
            placeholder={t('palettePlaceholder')}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActive(0)
            }}
            onKeyDown={onKeyDown}
            autoComplete="off"
            spellCheck={false}
            className="h-16 flex-1 bg-transparent text-[18px] text-ink outline-none placeholder:text-ink-3"
          />
          <kbd className="kbd">Esc</kbd>
        </div>

        <p className="eyebrow px-5 pb-1 pt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-3" aria-live="polite">
          {heading}
        </p>

        {items.length === 0 ? (
          <p className="px-5 pb-8 pt-4 text-[15px] text-ink-2">{t('paletteEmpty')}</p>
        ) : (
          <ul ref={listRef} id={listId} role="listbox" aria-label={t('paletteResults')} className="max-h-[min(52vh,440px)] overflow-y-auto px-2.5 pb-3">
            {items.map((p, i) => {
              const primary = ne ? p.nameNe : p.nameEn
              const secondary = ne ? p.nameEn : p.nameNe
              const selected = i === active
              return (
                <motion.li
                  key={p.id}
                  id={optionId(i)}
                  role="option"
                  aria-selected={selected}
                  data-index={i}
                  initial={reduce ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 36, delay: Math.min(i, 8) * 0.02 }}
                  onMouseMove={() => setActive(i)}
                  onClick={() => openPortal(p)}
                  className="relative flex cursor-pointer items-center gap-4 rounded-[6px] px-3.5 py-3"
                >
                  {selected && (
                    <motion.span
                      layoutId="palette-active"
                      className="absolute inset-0 rounded-[6px] bg-tint ring-1 ring-line"
                      transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 600, damping: 42 }}
                    />
                  )}
                  {selected && <span aria-hidden="true" className="absolute inset-y-3 left-0 w-[3px] rounded-full bg-crimson" />}
                  <span className="relative min-w-0 flex-1">
                    <span className={`block truncate text-[15.5px] font-semibold text-ink`}>
                      {ne ? primary : <Highlight text={primary} query={query} />}
                    </span>
                    <span className="mt-0.5 flex min-w-0 items-center gap-2 text-[13px] text-ink-3">
                      <span className={`truncate ${ne ? '' : 'font-deva-display'}`} lang={ne ? 'en' : 'ne'}>
                        {secondary}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="shrink-0">{categoryLabel[p.category][lang]}</span>
                    </span>
                  </span>
                  <span className="relative hidden shrink-0 items-center gap-2 font-mono text-[12px] text-royal sm:flex">
                    {p.verified === 'http' && <span className="pulse-dot" aria-hidden="true" />}
                    {hostOf(p.url)}
                  </span>
                  {bookmarks.has(p.id) && <Heart className="relative size-3.5 shrink-0 text-crimson-ink" fill="currentColor" aria-label={t('bookmarked')} />}
                  <span className={`relative grid size-7 shrink-0 place-items-center rounded-[6px] transition-colors ${selected ? 'bg-crimson text-white' : 'text-ink-3'}`}>
                    {selected ? <CornerDownLeft className="size-3.5" aria-hidden="true" /> : <ArrowUpRight className="size-3.5" aria-hidden="true" />}
                  </span>
                </motion.li>
              )
            })}
          </ul>
        )}

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line bg-canvas/60 px-5 py-3 text-[12px] text-ink-3">
          <span className="flex items-center gap-1.5">
            <kbd className="kbd">↑</kbd>
            <kbd className="kbd">↓</kbd> {t('hintNavigate')}
          </span>
          <span className="flex items-center gap-1.5">
            <kbd className="kbd">↵</kbd> {t('hintOpen')}
          </span>
          <span className="flex items-center gap-1.5">
            <kbd className="kbd">⇧</kbd>
            <kbd className="kbd">↵</kbd> {t('hintCopy')}
          </span>
          <span className="ml-auto flex items-center gap-1.5">
            <kbd className="kbd">Esc</kbd> {t('hintClose')}
          </span>
        </div>
      </motion.div>
    </div>
  )
}
