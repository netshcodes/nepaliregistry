import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, useReducedMotion } from 'motion/react'
import * as m from 'motion/react-m'
import { useApp, type ThemePref } from '../state'
import { useFocusTrap } from '../lib/useFocusTrap'
import { Icon, type IconName } from './Icons'
import { spring } from '../lib/motion'
import type { Lang } from '../i18n'
import { useModKey } from '../lib/platform'
import { Link, useRouter } from '../lib/router'

export function Logo() {
  return (
    <Link className="logo" href="/" aria-label="Nepali Registry home">
      <img className="logo-mark" src="/logo.webp" width={32} height={32} alt="" />
      <span className="logo-word">
        Nepali <span>Registry</span>
      </span>
    </Link>
  )
}

const TASKS = [
  { en: 'Renew passport', ne: 'राहदानी नवीकरण' },
  { en: 'Check PAN / tax', ne: 'प्यान / कर जाँच' },
  { en: 'Get a driving license', ne: 'सवारी चालक अनुमतिपत्र' },
  { en: 'Apply for Lok Sewa', ne: 'लोक सेवा आवेदन' },
  { en: 'Find land records', ne: 'जग्गाको अभिलेख' },
  { en: 'Visa & immigration', ne: 'भिसा र अध्यागमन' },
]

function NeedTo() {
  const { t, lang, paletteOpen, setPaletteOpen } = useApp()
  const modKey = useModKey()
  const reduce = useReducedMotion()
  const [i, setI] = useState(0)
  const [focused, setFocused] = useState(false)

  useEffect(() => {
    if (reduce || focused || paletteOpen) return
    const id = window.setInterval(() => {
      if (!document.hidden) setI((n) => (n + 1) % TASKS.length)
    }, 2400)
    return () => window.clearInterval(id)
  }, [reduce, focused, paletteOpen])

  const task = TASKS[reduce ? 0 : i]

  return (
    <div className="need-to">
      <span className="need-to-label" aria-hidden="true">
        {t('navTasks')}
      </span>
      <div className="need-to-field">
        <Icon name="search" size={17} className="need-to-icon" />
        <input
          type="search"
          readOnly
          className="need-to-input"
          aria-label={`${t('navTasks')} ${t('searchLabel')} (${modKey} K)`}
          aria-haspopup="dialog"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onClick={() => setPaletteOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === 'ArrowDown') {
              e.preventDefault()
              setPaletteOpen(true)
            } else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey && e.key !== '/') {
              e.preventDefault()
              setPaletteOpen(true, e.key)
            }
          }}
        />
        <span className="need-to-roll" aria-hidden="true">
          <AnimatePresence mode="popLayout" initial={false}>
            <m.span
              key={`${lang}-${task.en}`}
              initial={{ y: '110%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              exit={{ y: '-110%', opacity: 0 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            >
              {lang === 'ne' ? task.ne : task.en}
            </m.span>
          </AnimatePresence>
        </span>
        <kbd className="need-to-kbd" aria-hidden="true">
          {modKey} K
        </kbd>
      </div>
    </div>
  )
}

export function Header() {
  const { t, setPaletteOpen } = useApp()
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])

  return (
    <header className="site-header" data-intro="header">
      <Logo />
      <NeedTo />
      <button type="button" className="icon-btn header-search" aria-label={t('navSearch')} onClick={() => setPaletteOpen(true)}>
        <Icon name="search" size={20} />
      </button>
      <button
        type="button"
        className="btn btn-primary btn-menu"
        aria-expanded={open}
        aria-controls="site-menu"
        aria-haspopup="dialog"
        onClick={() => setOpen((o) => !o)}
      >
        {t('menu')}
      </button>
      <AnimatePresence>{open && <MenuPanel onClose={close} />}</AnimatePresence>
    </header>
  )
}

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  id,
}: {
  label: string
  value: T
  options: Array<{ value: T; label: string; icon?: IconName; text?: string }>
  onChange: (v: T, e: React.MouseEvent) => void
  id: string
}) {
  return (
    <div className="segmented" role="radiogroup" aria-label={label}>
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={o.label}
            title={o.label}
            className={active ? 'seg active' : 'seg'}
            onClick={(e) => onChange(o.value, e)}
          >
            {active && <m.span layoutId={`seg-${id}`} className="seg-thumb" transition={spring.snappy} />}
            <span className="seg-content">{o.icon ? <Icon name={o.icon} size={16} /> : o.text}</span>
          </button>
        )
      })}
    </div>
  )
}

function MenuPanel({ onClose }: { onClose: () => void }) {
  const { t, theme, setTheme, lang, setLang, setPaletteOpen } = useApp()
  const modKey = useModKey()
  const { route, navigate } = useRouter()
  const ref = useRef<HTMLDivElement>(null)
  useFocusTrap(ref, true, onClose)

  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('.menu-links a')?.focus({ preventScroll: true })
  }, [])

  const links: Array<[string, string]> = [
    ['/', t('navHome')],
    ['/registry', t('navDirectory')],
    ['/registry#bookmarked', t('navBookmarks')],
    ['/method', t('navHow')],
  ]

  return (
    <>
      <m.div
        className="menu-scrim"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
      />
      <m.div
        ref={ref}
        id="site-menu"
        role="dialog"
        aria-modal="true"
        aria-label={t('menu')}
        className="menu-panel"
        initial={{ opacity: 0, scale: 0.94, y: -8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: -6, transition: { duration: 0.16 } }}
        transition={spring.panel}
        style={{ transformOrigin: 'top right' }}
      >
        <div className="menu-top">
          <div className="menu-controls">
            <Segmented<ThemePref>
              id="theme"
              label={t('theme')}
              value={theme}
              onChange={(v, e) => setTheme(v, { x: e.clientX, y: e.clientY })}
              options={[
                { value: 'system', label: t('system'), icon: 'monitor' },
                { value: 'light', label: t('light'), icon: 'sun' },
                { value: 'dark', label: t('dark'), icon: 'moon' },
              ]}
            />
            <Segmented<Lang>
              id="lang"
              label={t('language')}
              value={lang}
              onChange={(v) => setLang(v)}
              options={[
                { value: 'en', label: 'English', text: 'EN' },
                { value: 'ne', label: 'नेपाली', text: 'ने' },
              ]}
            />
          </div>
          <button type="button" className="icon-btn" aria-label={t('close')} onClick={onClose}>
            <Icon name="close" size={18} />
          </button>
        </div>
        <nav className="menu-links" aria-label={t('menu')}>
          {links.map(([href, label], i) => (
            <m.a
              key={href}
              href={href}
              aria-current={href === route ? 'page' : undefined}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...spring.snappy, delay: 0.03 + i * 0.03 }}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
                e.preventDefault()
                onClose()
                navigate(href)
              }}
            >
              {label}
            </m.a>
          ))}
          <m.button
            type="button"
            className="menu-search"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...spring.snappy, delay: 0.03 + links.length * 0.03 }}
            onClick={() => {
              onClose()
              setPaletteOpen(true)
            }}
          >
            {t('navSearch')} <kbd>{modKey} K</kbd>
          </m.button>
        </nav>
        <div className="menu-foot">
          <p className="menu-foot-title">{t('shortcuts')}</p>
          <ul>
            <li><kbd>/</kbd> {t('scSearch')}</li>
            <li><kbd>←</kbd><kbd>→</kbd> {t('scCards')}</li>
            <li><kbd>B</kbd> {t('scBookmark')}</li>
            <li><kbd>C</kbd> {t('scCopy')}</li>
          </ul>
        </div>
      </m.div>
    </>
  )
}
