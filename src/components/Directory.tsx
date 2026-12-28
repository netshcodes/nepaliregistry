import { memo, useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { useApp } from '../state'
import { hostOf, portalById, type Category, type Portal } from '../data/portals'
import { entryHref, type ListedPortal } from '../lib/submissions'
import { APPROVED_PREFIX } from '../lib/submission'
import { SubmitButton, SubmitDialog, SubmittedList } from './Submissions'
import { checks, type CheckStatus } from '../data/checks'
import { categoryLabel, num, translate, type Key } from '../i18n'
import { Icon } from './Icons'
import { ServiceArtThumb } from './ServiceArt'
import { searchAll } from '../lib/fuzzy'
import { EASE_OUT, spring } from '../lib/motion'
import { Both } from './Both'
import { useFocusTrap } from '../lib/useFocusTrap'
import { Link } from '../lib/router'
import { pageHref } from '../lib/pages'

type Tab = Category | 'bookmarked' | 'submitted'
const TABS: Tab[] = ['ministry', 'service', 'constitutional', 'province', 'bookmarked', 'submitted']
const isExtra = (x: Tab): x is 'bookmarked' | 'submitted' => x === 'bookmarked' || x === 'submitted'
const PORTAL_HASH = 'portal-'

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Hashes that point into the registry section on the homepage. */
export const isRegistryHash = (hash: string) => {
  const h = decodeURIComponent(hash.slice(1))
  return h === 'registry' || h === 'submit' || h.startsWith(PORTAL_HASH) || (TABS as string[]).includes(h)
}

/**
 * Brings the registry section into view: smooth unless the reader prefers reduced motion. With
 * `focus`, keyboard focus moves to the section heading so the next Tab continues from there.
 */
export function scrollToRegistry({ focus = false, instant = false } = {}) {
  const section = document.getElementById('registry')
  if (!section) return
  section.scrollIntoView({ behavior: instant || prefersReducedMotion() ? 'instant' : 'smooth', block: 'start' })
  if (focus) document.getElementById('dir-heading')?.focus({ preventScroll: true })
}

/** The registry section of the homepage: a heading, a search box and category tabs over the cards. */
export function Directory() {
  const { t, lang, bookmarks, index, serviceIndex, submissions } = useApp()
  const { directory, find } = submissions
  const [submitOpen, setSubmitOpen] = useState(false)
  const openSubmit = useCallback(() => setSubmitOpen(true), [])
  const closeSubmit = useCallback(() => setSubmitOpen(false), [])
  const [tab, setTab] = useState<Tab>('ministry')
  const [query, setQuery] = useState('')
  const [flash, setFlash] = useState<string | null>(null)
  const [pickerOpen, setPickerOpen] = useState(false)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const sheetRef = useRef<HTMLDivElement>(null)
  const closePicker = useCallback(() => setPickerOpen(false), [])
  useFocusTrap(sheetRef, pickerOpen, closePicker)
  const gridRef = useRef<HTMLUListElement>(null)
  const searchId = useId()
  const hashSeen = useRef(false)

  useEffect(() => {
    const onTab = (e: Event) => setTab((e as CustomEvent<Tab>).detail)
    const fromHash = () => {
      const hash = decodeURIComponent(window.location.hash.slice(1))
      if (hash === 'submit') {
        history.replaceState(null, '', '#registry')
        scrollToRegistry({ instant: true })
        document.getElementById('dir-heading')?.focus({ preventScroll: true })
        setSubmitOpen(true)
      } else if ((TABS as string[]).includes(hash)) {
        setTab(hash as Tab)
        scrollToRegistry()
      } else if (hash.startsWith(PORTAL_HASH)) {
        const p = find(hash.slice(PORTAL_HASH.length))
        if (!p) return
        setTab(p.category)
        setQuery('')
        setFlash(p.id)
      }
    }
    if (!hashSeen.current) {
      hashSeen.current = true
      fromHash()
    } else if (window.location.hash.startsWith(`#${PORTAL_HASH}${APPROVED_PREFIX}`)) fromHash()
    window.addEventListener('nr:tab', onTab)
    window.addEventListener('hashchange', fromHash)
    return () => {
      window.removeEventListener('nr:tab', onTab)
      window.removeEventListener('hashchange', fromHash)
    }
  }, [find])

  useEffect(() => {
    if (!flash) return
    const raf = requestAnimationFrame(() => {
      document.getElementById(`${PORTAL_HASH}${flash}`)?.scrollIntoView({ behavior: prefersReducedMotion() ? 'instant' : 'smooth', block: 'center' })
    })
    const id = window.setTimeout(() => setFlash(null), 2600)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(id)
    }
  }, [flash])

  const counts = useMemo(() => {
    const c: Record<Tab, number> = { ministry: 0, service: 0, constitutional: 0, province: 0, bookmarked: 0, submitted: submissions.pending.length }
    for (const p of directory) {
      c[p.category]++
      if (bookmarks.has(p.id)) c.bookmarked++
    }
    return c
  }, [bookmarks, directory, submissions.pending.length])

  const searching = query.trim().length > 0
  const inTab = useMemo(
    () => directory.filter((p) => (tab === 'bookmarked' ? bookmarks.has(p.id) : p.category === tab)),
    [tab, bookmarks, directory],
  )
  // A search looks across every category, best match first; the tabs only apply while it is empty.
  // Services come before offices: someone searching "driving license renewal" wants the application, not the department.
  const found = useMemo(
    () => (searching ? searchAll(index, serviceIndex, query, { offices: directory.length, services: 6 }) : null),
    [searching, index, serviceIndex, query, directory.length],
  )
  const serviceHits = useMemo(() => found?.services.map((h) => h.service) ?? [], [found])
  // Offices follow the services: those that run a matched service first, then the other matches.
  const officeHits = useMemo(() => {
    if (!found) return inTab
    const lead = serviceHits.map((s) => portalById.get(s.office)).filter((p): p is Portal => !!p)
    return [...new Set([...lead, ...found.offices.map((hit) => hit.portal)])]
  }, [found, serviceHits, inTab])

  const tabLabel = (x: Tab) => (isExtra(x) ? t(x) : categoryLabel[x][lang])
  const tabLabelEn = (x: Tab) => (isExtra(x) ? translate('en')(x) : categoryLabel[x].en)
  const submittedTab = !searching && tab === 'submitted'
  const shownCount = submittedTab ? submissions.pending.length : serviceHits.length + officeHits.length

  useEffect(() => {
    if (!pickerOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const selected = sheetRef.current?.querySelector<HTMLElement>('[aria-pressed="true"]')
    selected?.focus()
    return () => {
      document.body.style.overflow = prev
    }
  }, [pickerOpen])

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
    <section className="section directory home-directory" id="registry" aria-labelledby="dir-heading">
      <div className="section-head" data-reveal>
        <h2 className="display-md stack" id="dir-heading" tabIndex={-1}>
          <Both k="registry" />
        </h2>
        <p className="section-sub stack">
          <Both k="homeDirSub" />
        </p>
      </div>
      <div className="dir-controls">
        <div className="dir-search" role="search">
          <label className="sr-only" htmlFor={searchId}>
            {t('dirSearchLabel')}
          </label>
          <Icon name="search" size={18} className="dir-search-icon" />
          <input
            id={searchId}
            type="search"
            className="dir-search-input"
            value={query}
            placeholder={t('dirSearchPlaceholder')}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="search"
            onChange={(e) => {
              setQuery(e.target.value)
              if (e.target.value.trim()) setPickerOpen(false)
            }}
            onKeyDown={(e) => e.key === 'Escape' && query && (e.preventDefault(), setQuery(''))}
          />
          {searching && (
            <button type="button" className="dir-search-clear" onClick={() => setQuery('')}>
              <Icon name="close" size={16} />
              <span className="sr-only">{t('clearSearch')}</span>
            </button>
          )}
        </div>
        <button
          type="button"
          className="tab-picker"
          hidden={searching}
          aria-haspopup="dialog"
          aria-expanded={pickerOpen}
          aria-controls={pickerOpen ? 'tab-sheet' : undefined}
          onClick={() => setPickerOpen(true)}
        >
          <span className="tab-picker-label">
            {tab === 'bookmarked' && <Icon name="bookmark" size={16} />}
            <span>{tabLabel(tab)}</span>
            <span className="tab-count">{num(counts[tab], lang)}</span>
          </span>
          <span className="sr-only">{t('chooseCategory')}</span>
          <Icon name="arrowRight" size={16} className="tab-picker-chevron" />
        </button>
        <div className="tabs" role="tablist" aria-label={t('navDirectory')} hidden={searching}>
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
                <span className="tab-content" lang="en">
                  {x === 'bookmarked' && <Icon name="bookmark" size={15} />}
                  <span>{tabLabelEn(x)}</span>
                  <span className="tab-count">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <m.span
                        key={counts[x]}
                        initial={{ y: 8, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -8, opacity: 0 }}
                        transition={{ duration: 0.22, ease: EASE_OUT }}
                      >
                        {counts[x]}
                      </m.span>
                    </AnimatePresence>
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {pickerOpen && (
        <div className="tab-sheet-layer">
          <div className="tab-sheet-scrim" onClick={closePicker} />
          <div
            ref={sheetRef}
            id="tab-sheet"
            className="tab-sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="tab-sheet-title"
          >
            <div className="tab-sheet-head">
              <h2 id="tab-sheet-title">{t('categories')}</h2>
              <button type="button" className="icon-btn" onClick={closePicker} aria-label={t('close')}>
                <Icon name="close" size={18} />
              </button>
            </div>
            <ul className="tab-sheet-list">
              {TABS.map((x) => (
                <li key={x}>
                  <button
                    type="button"
                    className={tab === x ? 'tab-sheet-option on' : 'tab-sheet-option'}
                    aria-pressed={tab === x}
                    onClick={() => {
                      setTab(x)
                      setPickerOpen(false)
                    }}
                  >
                    <span>
                      {x === 'bookmarked' && <Icon name="bookmark" size={16} />}
                      {tabLabel(x)}
                    </span>
                    <span className="tab-count">{num(counts[x], lang)}</span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="tab-sheet-foot">
              <SubmitButton
                onClick={() => {
                  setPickerOpen(false)
                  requestAnimationFrame(() => {
                    document.querySelector<HTMLElement>('.tab-picker')?.focus()
                    setSubmitOpen(true)
                  })
                }}
              />
            </div>
          </div>
        </div>
      )}

      <div
        id="dir-panel"
        role={searching ? 'region' : 'tabpanel'}
        aria-labelledby={searching ? 'dir-results' : `tab-${tab}`}
      >
        {searching ? (
          <p className="dir-results" id="dir-results">
            {num(serviceHits.length + officeHits.length, lang)} {t(serviceHits.length + officeHits.length === 1 ? 'resultCount' : 'resultsCount')}
          </p>
        ) : (
          <h3 className="sr-only">{tabLabel(tab)}</h3>
        )}
        <p className="sr-only" aria-live="polite">
          {num(shownCount, lang)} {t(shownCount === 1 ? 'resultCount' : 'resultsCount')}
        </p>
        {serviceHits.length > 0 && (
          <div className="svc-block">
            <h3 className="svc-heading">{t('servicesHeading')}</h3>
            <ul className="svc-list" role="list">
              {serviceHits.map((s) => {
                const office = portalById.get(s.office)
                return (
                  <li key={s.id} className="svc">
                    <ServiceArtThumb id={s.id} size={48} />
                    <div className="svc-body">
                      <span className="badge svc-badge">{t('onlineService')}</span>
                      <a className="svc-link" href={s.url} target="_blank" rel="noopener noreferrer">
                        <span className={lang === 'ne' ? 'ne' : undefined}>{lang === 'ne' ? s.nameNe : s.nameEn}</span>
                        <span className="sr-only"> ({t('opensNewTab')})</span>
                        <Icon name="external" size={16} />
                      </a>
                      <p className="svc-office">
                        {t('handledBy')}{' '}
                        {office ? (
                          <Link href={pageHref(office.id)}>{lang === 'ne' ? office.nameNe : office.nameEn}</Link>
                        ) : null}
                        <span className="svc-host" lang="en">{hostOf(s.url)}</span>
                      </p>
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        )}
        {searching && officeHits.length > 0 && <h3 className="svc-heading">{t('officesHeading')}</h3>}
        {submittedTab ? (
          <SubmittedList formatDate={(iso) => formatCheckDate(iso, lang)} onSubmit={openSubmit} />
        ) : officeHits.length === 0 && serviceHits.length === 0 ? (
          <m.p className="dir-empty" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
            {searching ? t('noResults') : tab === 'bookmarked' ? t('noBookmarks') : t('noMatches')}
          </m.p>
        ) : (
          <ul className="grid" ref={gridRef} role="list" onKeyDown={(e) => gridKeys(e, gridRef.current)}>
            <AnimatePresence mode="popLayout" initial={false}>
              {officeHits.map((p, i) => (
                <Card key={p.id} portal={p} order={i} flash={flash === p.id} layout={!searching} />
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>
      {!submittedTab && (
        <div className="submit-cta">
          <p>{t('submitMissing')}</p>
          <SubmitButton onClick={openSubmit} />
        </div>
      )}
      {submitOpen && (
        <SubmitDialog
          onClose={closeSubmit}
          onView={() => {
            setSubmitOpen(false)
            setQuery('')
            setTab('submitted')
            requestAnimationFrame(() => scrollToRegistry({ focus: true }))
          }}
        />
      )}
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

type Check = 'http' | 'dns' | 'archived' | 'unreachable'
const CHECK: Record<Check, { label: Key; tip: Key; icon: 'shield' | 'globe' | 'archive' | 'info' }> = {
  http: { label: 'httpVerified', tip: 'httpVerifiedTip', icon: 'shield' },
  dns: { label: 'dnsVerified', tip: 'dnsVerifiedTip', icon: 'globe' },
  archived: { label: 'archived', tip: 'archivedTip', icon: 'archive' },
  unreachable: { label: 'unreachable', tip: 'unreachableTip', icon: 'info' },
}

const NE_DIGITS = '०१२३४५६७८९'
const MONTHS = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  ne: ['जनवरी', 'फेब्रुअरी', 'मार्च', 'अप्रिल', 'मे', 'जुन', 'जुलाई', 'अगस्ट', 'सेप्टेम्बर', 'अक्टोबर', 'नोभेम्बर', 'डिसेम्बर'],
}

/** "2026-12-28" as "28 December 2026" or "२८ डिसेम्बर २०२६". */
export function formatCheckDate(iso: string, lang: 'en' | 'ne') {
  const [y, m, d] = iso.split('-').map(Number)
  const text = `${d} ${MONTHS[lang][m - 1]} ${y}`
  return lang === 'ne' ? text.replace(/\d/g, (n) => NE_DIGITS[Number(n)]) : text
}

/** The check recorded for a portal; falls back to portals.ts when checks.ts has no entry yet. */
export function checkOf(p: ListedPortal): { status: CheckStatus | 'dns'; checkedOn: string | null } {
  const c = checks[p.id]
  return c ? c : { status: p.verified, checkedOn: p.checkedOn ?? null }
}

/** A labelled verification badge; the tooltip says exactly what was checked, and when. */
function CheckBadge({ kind, date }: { kind: Check; date: string | null }) {
  const { t, lang } = useApp()
  const id = useId()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLSpanElement>(null)
  const openAtPress = useRef<boolean | null>(null)
  const c = CHECK[kind]

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const onDown = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onDown)
    }
  }, [open])

  return (
    <span
      ref={ref}
      className="check"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setOpen(false)}
    >
      <button
        type="button"
        className={`check-btn check-${kind}`}
        aria-describedby={id}
        aria-expanded={open}
        onPointerDown={() => (openAtPress.current = open)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={() => {
          const was = openAtPress.current ?? open
          openAtPress.current = null
          setOpen(!was)
        }}
      >
        <Icon name={c.icon} size={14} />
        {t(c.label)}
      </button>
      <span role="tooltip" id={id} className={open ? 'tip open' : 'tip'}>
        {date && kind !== 'archived' ? t(kind === 'http' ? 'httpTipOn' : 'dnsTipOn').replace('{date}', formatCheckDate(date, lang)) : t(c.tip)}
      </span>
    </span>
  )
}

const tagsOf = (p: Portal) => [...new Set(p.keywords)].filter((k) => k !== p.id).slice(0, 4)

const Card = memo(function Card({ portal: p, order, flash, layout }: { portal: Portal; order: number; flash: boolean; layout: boolean }) {
  const { t, lang, bookmarks, toggleBookmark, copyUrl } = useApp()
  const [copied, setCopied] = useState(false)
  const marked = bookmarks.has(p.id)
  const primary = lang === 'ne' ? p.nameNe : p.nameEn
  const secondary = lang === 'ne' ? p.nameEn : p.nameNe
  const desc = lang === 'ne' ? p.descNe : p.descEn
  const host = hostOf(p.url)
  const check = checkOf(p)
  const badges: Check[] = check.status === 'http' ? ['http'] : check.status === 'dns' ? ['dns', 'archived'] : ['unreachable']

  useEffect(() => {
    if (!copied) return
    const id = window.setTimeout(() => setCopied(false), 1600)
    return () => window.clearTimeout(id)
  }, [copied])

  const copy = () => copyUrl(p).then((ok) => ok && setCopied(true))

  return (
    <m.li
      layout={layout ? 'position' : false}
      id={`${PORTAL_HASH}${p.id}`}
      className={flash ? 'card flash' : 'card'}
      initial={{ opacity: 0, y: 14, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1, transition: { ...spring.soft, delay: Math.min(order, 12) * 0.018 } }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.14 } }}
      transition={spring.soft}
    >
      <div className="card-top">
        <span className={`badge cat-${p.category}`}>{categoryLabel[p.category].short[lang]}</span>
        <span className="card-checks">
          {badges.map((c) => (
            <CheckBadge key={c} kind={c} date={check.checkedOn} />
          ))}
        </span>
      </div>
      <h3 className={`card-name ${lang === 'ne' ? 'ne' : ''}`}>
        <Link
          className="card-link"
          href={entryHref(p)}
          aria-describedby={`desc-${p.id}`}
          onKeyDown={(e) => {
            if (e.metaKey || e.ctrlKey || e.altKey) return
            const k = e.key.toLowerCase()
            if (k === 'b') {
              e.preventDefault()
              toggleBookmark(p)
            } else if (k === 'c') {
              e.preventDefault()
              copy()
            }
          }}
        >
          {primary}
        </Link>
      </h3>
      <p className={`card-alt ${lang === 'ne' ? '' : 'ne'}`} lang={lang === 'ne' ? 'en' : 'ne'}>{secondary}</p>
      <p className="card-desc" id={`desc-${p.id}`}>{desc}</p>
      <p className="sr-only">{t('keywords')}:</p>
      <ul className="card-tags" lang="en">
        {tagsOf(p).map((k) => (
          <li key={k}>{k}</li>
        ))}
      </ul>
      {check.checkedOn && (
        <p className="card-checked">
          {t('lastVerified')} <time dateTime={check.checkedOn}>{formatCheckDate(check.checkedOn, lang)}</time>
        </p>
      )}
      <div className="card-foot">
        <span className="card-host" lang="en">{host}</span>
        <div className="card-actions">
          <a
            className="icon-btn"
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={-1}
            aria-hidden="true"
            title={t('openSite')}
          >
            <Icon name="external" size={17} />
          </a>
          <button
            type="button"
            className={copied ? 'icon-btn copy done' : 'icon-btn copy'}
            aria-label={`${t('copyUrl')}: ${host}`}
            title={t('copyUrl')}
            onClick={copy}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <m.span
                key={String(copied)}
                className="icon-swap"
                initial={{ scale: 0.5, opacity: 0, rotate: copied ? -20 : 0 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                exit={{ scale: 0.5, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 600, damping: 22 }}
              >
                <Icon name={copied ? 'check' : 'copy'} size={17} />
              </m.span>
            </AnimatePresence>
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
