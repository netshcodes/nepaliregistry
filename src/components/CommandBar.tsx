import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { useApp } from '../state'
import { useFocusTrap } from '../lib/useFocusTrap'
import { highlightRanges, searchAll } from '../lib/fuzzy'
import { hostOf, portalById, type Portal } from '../data/portals'
import type { Service } from '../data/services'
import { quickPortalIds } from '../data/tasks'
import { categoryLabel, num } from '../i18n'
import { useModKey } from '../lib/platform'
import { Icon } from './Icons'
import { ServiceArtThumb } from './ServiceArt'
import { hasServiceArt } from '../data/serviceArt'
import { spring } from '../lib/motion'
import { useRouter } from '../lib/router'
import { entryHref } from '../lib/submissions'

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
  const { t, lang, index, serviceIndex, paletteSeed, bookmarks, toggleBookmark, copyUrl, submissions } = useApp()
  const find = submissions.find
  const { navigate } = useRouter()
  const modKey = useModKey()
  const [query, setQuery] = useState(paletteSeed)
  const [active, setActive] = useState(0)
  const panelRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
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

  type Item = { kind: 'service'; service: Service } | { kind: 'portal'; portal: Portal }
  const items: Item[] = useMemo(() => {
    if (!query.trim()) {
      const fromTasks = quickPortalIds.map((id) => portalById.get(id)!)
      const marked = [...bookmarks].map((id) => find(id)).filter((p): p is Portal => !!p && !fromTasks.includes(p))
      return [...marked, ...fromTasks].map((portal) => ({ kind: 'portal' as const, portal }))
    }
    // Services first, then the offices: the application page is what most searches are for.
    const found = searchAll(index, serviceIndex, query, { offices: 12, services: 4 })
    const svc = found.services.map((h) => ({ kind: 'service' as const, service: h.service }))
    const lead = svc.map((x) => portalById.get(x.service.office)).filter((p): p is Portal => !!p)
    const matched = found.offices.map((hit) => hit.portal)
    const offices = [...new Set([...lead, ...matched])].slice(0, 12 - svc.length).map((portal) => ({ kind: 'portal' as const, portal }))
    return [...svc, ...offices]
  }, [query, index, serviceIndex, bookmarks, find])

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active])

  const openPortal = (p: Portal) => {
    onClose()
    navigate(entryHref(p))
  }

  const openItem = (item: Item) => {
    if (item.kind === 'portal') return openPortal(item.portal)
    onClose()
    window.open(item.service.url, '_blank', 'noopener,noreferrer')
  }

  const showInRegistry = (p: Portal) => {
    onClose()
    navigate(`/#portal-${p.id}`)
  }

  const showItem = (item: Item) => showInRegistry(item.kind === 'portal' ? item.portal : portalById.get(item.service.office)!)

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
      const item = items[active]
      if (!item) return
      if (e.metaKey || e.ctrlKey) showItem(item)
      else if (item.kind === 'service') openItem(item)
      else if (e.shiftKey) copyUrl(item.portal)
      else if (e.altKey) toggleBookmark(item.portal)
      else openPortal(item.portal)
    }
  }

  const heading = query.trim() ? t('results') : bookmarks.size ? `${t('bookmarked')} · ${t('quickTasks')}` : t('quickTasks')
  const optionId = (i: number) => `${listId}-opt-${i}`

  const renderItem = (item: Item, i: number) => {
    const p = item.kind === 'portal' ? item.portal : null
    const svc = item.kind === 'service' ? item.service : null
    const office = svc ? portalById.get(svc.office) : null
    const primary = svc ? (lang === 'ne' ? svc.nameNe : svc.nameEn) : lang === 'ne' ? p!.nameNe : p!.nameEn
    const secondary = svc
      ? `${t('handledBy')} ${office ? (lang === 'ne' ? office.nameNe : office.nameEn) : ''}`
      : lang === 'ne' ? p!.nameEn : p!.nameNe
    const url = svc ? svc.url : p!.url
    return (
      <div
        key={svc ? `svc-${svc.id}` : p!.id}
        id={optionId(i)}
        data-index={i}
        role="option"
        aria-selected={i === active}
        className={svc ? 'palette-item is-service' : 'palette-item'}
        onMouseMove={() => i !== active && setActive(i)}
        onClick={() => openItem(item)}
      >
        {i === active && <m.span layoutId="palette-active" className="palette-active" transition={spring.snappy} />}
        {svc && hasServiceArt(svc.id) ? (
          <ServiceArtThumb id={svc.id} size={32} />
        ) : (
          <span className={`cat-dot ${svc ? 'cat-online' : `cat-${p!.category}`}`} aria-hidden="true" />
        )}
        <span className="palette-text">
          {query.trim() && (
            <span className={svc ? 'palette-kind is-service' : 'palette-kind'}>
              {svc ? t('onlineService') : categoryLabel[p!.category].short[lang]}
            </span>
          )}
          <span className={`palette-name ${lang === 'ne' ? 'ne' : ''}`}>
            {lang === 'ne' ? primary : <Highlight text={primary} query={query} />}
          </span>
          <span className="palette-meta">
            <span className={!svc && lang !== 'ne' ? 'ne' : undefined}>{secondary}</span>
            <span className="palette-host">{hostOf(url)}</span>
          </span>
        </span>
        {svc ? (
          <span className="badge svc-badge palette-cat">{t('onlineService')}</span>
        ) : (
          <span className="palette-cat">{categoryLabel[p!.category].short[lang]}</span>
        )}
        {p && bookmarks.has(p.id) && <Icon name="bookmark" size={16} className="palette-bm" aria-label={t('bookmarked')} />}
        {/* Pointer shortcut only; keyboard users have Ctrl/⌘ + Enter, and an option can't hold a control. */}
        <span
          className="palette-show"
          aria-hidden="true"
          title={t('showInRegistry')}
          onClick={(e) => {
            e.stopPropagation()
            showItem(item)
          }}
        >
          <Icon name="list" size={17} />
        </span>
        {svc && <span className="sr-only"> ({t('opensNewTab')})</span>}
        <Icon name={svc ? 'external' : 'arrowUpRight'} size={18} className="palette-go" />
      </div>
    )
  }

  const serviceCount = items.filter((item) => item.kind === 'service').length
  const groups = query.trim()
    ? [
        { key: 'services', label: t('servicesHeading'), from: 0, to: serviceCount },
        { key: 'offices', label: t('officesHeading'), from: serviceCount, to: items.length },
      ].filter((g) => g.to > g.from)
    : []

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
            <div ref={listRef} id={listId} role="listbox" aria-label={heading} className="palette-list">
              {groups.length
                ? groups.map((g) => (
                    <div key={g.key} role="group" aria-labelledby={`${listId}-${g.key}`} className="palette-group">
                      <div id={`${listId}-${g.key}`} role="presentation" className="palette-group-label">
                        {g.label}
                      </div>
                      {items.slice(g.from, g.to).map((item, j) => renderItem(item, g.from + j))}
                    </div>
                  ))
                : items.map(renderItem)}
            </div>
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
