import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { useApp, type ThemePref } from '../state'
import { useFocusTrap } from '../lib/useFocusTrap'
import { Icon, NepalFlag, type IconName } from './Icons'
import { spring } from '../lib/motion'
import type { Lang } from '../i18n'
import { useModKey } from '../lib/platform'
import { DhakaBand } from './Dhaka'

export function Logo() {
  return (
    <a className="logo" href="#top" aria-label="NepaliRegistry home">
      <NepalFlag size={24} />
      <span className="logo-word">
        Nepali<span>Registry</span>
      </span>
    </a>
  )
}

export function Header() {
  const { t } = useApp()
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])

  return (
    <header className="site-header" data-intro="header">
      <Logo />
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
  const ref = useRef<HTMLDivElement>(null)
  useFocusTrap(ref, true, onClose)

  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('.menu-links a')?.focus({ preventScroll: true })
  }, [])

  const links: Array<[string, string]> = [
    ['#top', t('navHome')],
    ['#tasks', t('navTasks')],
    ['#directory', t('navDirectory')],
    ['#directory?bookmarked', t('navBookmarks')],
    ['#how', t('navHow')],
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
        <DhakaBand className="menu-trim" />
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
              href={href.split('?')[0]}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...spring.snappy, delay: 0.03 + i * 0.03 }}
              onClick={() => {
                if (href.endsWith('?bookmarked')) window.dispatchEvent(new CustomEvent('nr:tab', { detail: 'bookmarked' }))
                onClose()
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
