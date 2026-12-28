import { useEffect, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { useApp, type ThemePref } from '../state'
import { Icon, NepalFlag, type IconName } from './Icons'
import { spring } from '../lib/motion'
import { numPad, type Lang } from '../i18n'
import { useModKey } from '../lib/platform'

export function Logo({ id = 'logo' }: { id?: string }) {
  return (
    <a className="logo" href="#top" aria-labelledby={`${id}-label`}>
      <NepalFlag size={26} />
      <span className="logo-text" id={`${id}-label`}>
        <span className="logo-word">NepaliRegistry</span>
        <span className="logo-ne" lang="ne">नेपाली दर्ता</span>
      </span>
    </a>
  )
}

const THEME_ORDER: ThemePref[] = ['system', 'light', 'dark']
const THEME_ICON: Record<ThemePref, IconName> = { system: 'monitor', light: 'sun', dark: 'moon' }

function ThemeButton() {
  const { t, theme, setTheme } = useApp()
  const next = THEME_ORDER[(THEME_ORDER.indexOf(theme) + 1) % THEME_ORDER.length]
  return (
    <m.button
      type="button"
      className="tool-btn"
      aria-label={`${t('theme')}: ${t(theme)}`}
      title={`${t('theme')}: ${t(theme)}`}
      onClick={(e) => setTheme(next, { x: e.clientX, y: e.clientY })}
      whileTap={{ scale: 0.9 }}
      transition={spring.snappy}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <m.span
          key={theme}
          className="tool-icon"
          initial={{ rotate: -90, scale: 0.5, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          exit={{ rotate: 90, scale: 0.5, opacity: 0 }}
          transition={spring.snappy}
        >
          <Icon name={THEME_ICON[theme]} size={18} />
        </m.span>
      </AnimatePresence>
    </m.button>
  )
}

function LangSwitch() {
  const { t, lang, setLang } = useApp()
  const options: Array<{ value: Lang; label: string; text: string }> = [
    { value: 'en', label: 'English', text: 'EN' },
    { value: 'ne', label: 'नेपाली', text: 'ने' },
  ]
  return (
    <div className="lang-switch" role="radiogroup" aria-label={t('language')}>
      {options.map((o) => {
        const active = o.value === lang
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={o.label}
            title={o.label}
            className={active ? 'lang-opt active' : 'lang-opt'}
            onClick={() => setLang(o.value)}
          >
            {active && <m.span layoutId="lang-thumb" className="lang-thumb" transition={spring.snappy} />}
            <span className={`lang-text ${o.value === 'ne' ? 'ne' : ''}`}>{o.text}</span>
          </button>
        )
      })}
    </div>
  )
}

export function Header() {
  const { t, lang, setPaletteOpen } = useApp()
  const modKey = useModKey()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const links: Array<[string, string]> = [
    ['#tasks', t('navTasks')],
    ['#directory', t('navDirectory')],
    ['#how', t('navHow')],
  ]

  return (
    <header className={scrolled ? 'site-header is-scrolled' : 'site-header'} data-intro="header">
      <div className="header-inner">
        <Logo />
        <nav className="nav" aria-label={t('primaryNav')}>
          {links.map(([href, label], i) => (
            <a key={href} href={href} className="nav-link">
              <span className="nav-num" aria-hidden="true">{numPad(i + 1, lang)}</span>
              {label}
            </a>
          ))}
        </nav>
        <div className="header-tools">
          <m.button
            type="button"
            className="search-btn"
            aria-label={`${t('searchLabel')} (${modKey} K)`}
            aria-haspopup="dialog"
            onClick={() => setPaletteOpen(true)}
            whileTap={{ scale: 0.96 }}
            transition={spring.snappy}
          >
            <Icon name="search" size={17} />
            <span className="search-btn-text">{t('navSearch')}</span>
            <kbd aria-hidden="true">{modKey} K</kbd>
          </m.button>
          <LangSwitch />
          <ThemeButton />
        </div>
      </div>
    </header>
  )
}
