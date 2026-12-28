import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { useApp } from '../state'
import { useFocusTrap } from '../lib/useFocusTrap'
import { highlightRanges, search } from '../lib/fuzzy'
import { hostOf, portalById, type Portal } from '../data/portals'
import { quickPortalIds } from '../data/tasks'
import { categoryLabel, num } from '../i18n'
import { useModKey } from '../lib/platform'
import { Icon } from './Icons'
import { spring } from '../lib/motion'
import { useRouter } from '../lib/router'

function Highlight({ text, query }: { text: string; query: string }) {
  const ranges = highlightRanges(text, query)
  if (!ranges.length) return <>{text}</>
  const out: React.ReactNode[] = []
  let last = 0
  ranges.forEach(([s, e], i) => {
    if (s > last) out.push(text.slice(last, s))
    out.push(<mark key={i}>{text.slice(s, e)}</mark>)
    last = e
  })
  out.push(text.slice(last))
  return <>{out}</>
}

export function CommandBar() {
  const { paletteOpen, setPaletteOpen } = useApp()
  return <AnimatePresence>{paletteOpen && <Palette onClose={() => setPaletteOpen(false)} />}</AnimatePresence>
}

function Palette({ onClose }: { onClose: () => void }) {
  const { t, lang, index, paletteSeed, bookmarks, toggleBookmark, copyUrl } = useApp()
  const { navigate } = useRouter()
  const modKey = useModKey()
  const [query, setQuery] = useState(paletteSeed)
  const [active, setActive] = useState(0)
  const panelRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const listId = useId()
  const stableClose = useCallback(() => onClose(), [onClose])
  useFocusTrap(panelRef, true, stableClose)

  useEffect(() => {
    inputRef.current?.focus()
    const len = inputRef.current?.value.length ?? 0
    inputRef.current?.setSelectionRange(len, len)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  const items: Portal[] = useMemo(() => {
    if (!query.trim()) {
      const fromTasks = quickPortalIds.map((id) => portalById.get(id)!)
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

  const showInRegistry = (p: Portal) => {
    onClose()
    navigate(`/registry#portal-${p.id}`)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!items.length) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => (i + 1) % items.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => (i - 1 + items.length) % items.length)
    } else if (e.key === 'Home' && e.ctrlKey) {
      setActive(0)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const p = items[active]
      if (!p) return
      if (e.metaKey || e.ctrlKey) showInRegistry(p)
      else if (e.shiftKey) copyUrl(p)
      else if (e.altKey) toggleBookmark(p)
      else openPortal(p)
    }
  }

  const heading = query.trim() ? t('results') : bookmarks.size ? `${t('bookmarked')} · ${t('quickTasks')}` : t('quickTasks')
  const optionId = (i: number) => `${listId}-opt-${i}`

  return (
    <div className="palette-layer">
      <m.div
        className="palette-scrim"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.15 } }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
      />
      <m.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={t('paletteLabel')}
        className="palette"
        initial={{ opacity: 0, scale: 0.96, y: -12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98, y: -6, transition: { duration: 0.14 } }}
        transition={spring.panel}
      >
        <div className="palette-input-row">
          <Icon name="search" size={20} />
          <input
            ref={inputRef}
            className="palette-input"
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={items.length ? optionId(active) : undefined}
            aria-label={t('paletteLabel')}
            aria-keyshortcuts="Enter Shift+Enter Control+Enter Meta+Enter Alt+Enter"
            placeholder={t('palettePlaceholder')}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActive(0)
            }}
            onKeyDown={onKeyDown}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
          />
          <button type="button" className="kbd-btn" onClick={onClose}>
            Esc<span className="sr-only">, {t('close')}</span>
          </button>
        </div>

        <div className="palette-body">
          <p className="palette-heading" aria-live="polite">
            {heading}
            {query.trim() && items.length > 0 && <span> · {num(items.length, lang)} {t(items.length === 1 ? 'resultCount' : 'resultsCount')}</span>}
          </p>
          {items.length === 0 ? (
            <p className="palette-empty">{t('noResults')}</p>
          ) : (
            <ul ref={listRef} id={listId} role="listbox" aria-label={heading} className="palette-list">
              {items.map((p, i) => {
                const primary = lang === 'ne' ? p.nameNe : p.nameEn
                const secondary = lang === 'ne' ? p.nameEn : p.nameNe
                return (
                  <li
                    key={p.id}
                    id={optionId(i)}
                    data-index={i}
                    role="option"
                    aria-selected={i === active}
                    className="palette-item"
                    onMouseMove={() => i !== active && setActive(i)}
                    onClick={() => openPortal(p)}
                  >
                    {i === active && <m.span layoutId="palette-active" className="palette-active" transition={spring.snappy} />}
                    <span className={`cat-dot cat-${p.category}`} aria-hidden="true" />
                    <span className="palette-text">
                      <span className={`palette-name ${lang === 'ne' ? 'ne' : ''}`}>
                        {lang === 'ne' ? primary : <Highlight text={primary} query={query} />}
                      </span>
                      <span className="palette-meta">
                        <span className={lang === 'ne' ? '' : 'ne'}>{secondary}</span>
                        <span className="palette-host">{hostOf(p.url)}</span>
                      </span>
                    </span>
                    <span className="palette-cat">{categoryLabel[p.category].short[lang]}</span>
                    {bookmarks.has(p.id) && <Icon name="bookmark" size={16} className="palette-bm" aria-label={t('bookmarked')} />}
                    {/* Pointer shortcut only; keyboard users have Ctrl/⌘ + Enter, and an option can't hold a control. */}
                    <span
                      className="palette-show"
                      aria-hidden="true"
                      title={t('showInRegistry')}
                      onClick={(e) => {
                        e.stopPropagation()
                        showInRegistry(p)
                      }}
                    >
                      <Icon name="list" size={17} />
                    </span>
                    <Icon name="arrowUpRight" size={18} className="palette-go" />
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <div className="palette-foot" aria-hidden="true">
          <span><kbd>↑</kbd><kbd>↓</kbd> {t('navSearch')}</span>
          <span><kbd>↵</kbd> {t('open')}</span>
          <span><kbd>⇧ ↵</kbd> {t('copyShort')}</span>
          <span><kbd>{modKey} ↵</kbd> {t('showInRegistry')}</span>
          <span><kbd>{modKey === '⌘' ? '⌥' : 'Alt'} ↵</kbd> {t('bookmark')}</span>
          <span className="palette-foot-end"><kbd>Esc</kbd> {t('closeShort')}</span>
        </div>
      </m.div>
    </div>
  )
}
