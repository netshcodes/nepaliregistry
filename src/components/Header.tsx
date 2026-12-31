import { useEffect, useId, useRef, useState } from 'react'
import { useApp } from '../state'
import { Icon } from './Icons'
import { Both } from './Both'
import { Link, useRouter } from '../lib/router'
import { localizedPath } from '../lib/langPath'

export function Logo() {
  return (
    <Link className="logo" href="/" aria-label="Nepali Registry home">
      <img className="logo-mark" src="/logo.webp" width={32} height={32} alt="" />
      <span className="logo-word" lang="en">
        Nepali <span>Registry</span>
      </span>
    </Link>
  )
}

/** "Independent directory ⓘ": the disclaimer as a tooltip that opens on hover, focus or tap. */
function Disclaimer() {
  const { t } = useApp()
  const id = useId()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLSpanElement>(null)
  const openAtPress = useRef<boolean | null>(null)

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
      className="disclaimer"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setOpen(false)}
    >
      <button
        type="button"
        className="disclaimer-btn"
        aria-describedby={id}
        aria-expanded={open}
        onPointerDown={() => (openAtPress.current = open)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={() => {
          // A tap focuses (opening the tip) before it clicks; toggle from the state before the press.
          const was = openAtPress.current ?? open
          openAtPress.current = null
          setOpen(!was)
        }}
      >
        <span className="stack">
          <Both
            k="independent"
            render={(text) => (
              <span className="disc-label">
                {text}
                <Icon name="info" size={15} />
              </span>
            )}
          />
        </span>
      </button>
      <span role="tooltip" id={id} className={open ? 'tip open' : 'tip'}>
        {t('bannerMore')}
      </span>
    </span>
  )
}

function LangToggle() {
  const { t, lang, setLang } = useApp()
  return (
    <div className="lang-toggle" role="group" aria-label={t('language')}>
      <button type="button" className="lang-opt" aria-pressed={lang === 'en'} lang="en" onClick={() => setLang('en')}>
        <span aria-hidden="true">EN</span>
        <span className="sr-only">English</span>
      </button>
      <span className="lang-sep" aria-hidden="true">/</span>
      <button type="button" className="lang-opt" aria-pressed={lang === 'ne'} lang="ne" onClick={() => setLang('ne')}>
        नेपाली
      </button>
    </div>
  )
}

/** Crawlable language URLs. The visible switch stays a button so the existing layout does not change. */
function LangAlternates() {
  const { route } = useRouter()
  return (
    <nav className="sr-only" aria-label="Languages">
      <a href={localizedPath(route, 'en')} hrefLang="en" lang="en">
        English
      </a>
      <a href={localizedPath(route, 'ne')} hrefLang="ne" lang="ne">
        नेपाली
      </a>
    </nav>
  )
}

/** Phones get one chip that names the other language and switches only when tapped. */
function LangSwitch() {
  const { t, lang, setLang } = useApp()
  const other = lang === 'en' ? 'ne' : 'en'
  return (
    <button type="button" className="lang-switch" lang={lang} onClick={() => setLang(other)}>
      <span className="sr-only">{t('switchLang')} </span>
      <span key={other} lang={other}>
        {other === 'ne' ? 'ने' : 'EN'}
      </span>
    </button>
  )
}

/** One sun/moon button; the icon morphs from html[data-theme] so it never mismatches the prerendered markup. */
function ThemeToggle() {
  const { t, setTheme } = useApp()
  const [dark, setDark] = useState(false)

  useEffect(() => {
    const html = document.documentElement
    const sync = () => setDark(html.dataset.theme === 'dark')
    sync()
    const mo = new MutationObserver(sync)
    mo.observe(html, { attributes: true, attributeFilter: ['data-theme'] })
    return () => mo.disconnect()
  }, [])

  return (
    <button
      type="button"
      className="icon-btn theme-toggle"
      aria-label={t('darkMode')}
      aria-pressed={dark}
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        setTheme(dark ? 'light' : 'dark', { x: r.left + r.width / 2, y: r.top + r.height / 2 })
      }}
    >
      <svg className="sunmoon" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <mask id="sunmoon-cut">
          <rect width="24" height="24" fill="#fff" />
          <circle className="sm-cut" cx="25" cy="3" r="8" fill="#000" />
        </mask>
        <circle className="sm-core" cx="12" cy="12" r="5.5" fill="currentColor" mask="url(#sunmoon-cut)" />
        <g className="sm-rays" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M12 1.5v2M12 20.5v2M22.5 12h-2M3.5 12h-2M19.4 4.6 18 6M6 18l-1.4 1.4M19.4 19.4 18 18M6 6 4.6 4.6" />
        </g>
      </svg>
    </button>
  )
}

/** On phones the registry link leaves the top bar and sits under the page search instead. */
export function MobileRegistryLink() {
  const { route } = useRouter()
  const { t } = useApp()
  return (
    <nav className="mobile-links">
      {route !== '/map' && <Link className="mobile-map" href="/map"><Icon name="map" size={18} />{t('mapShort')}</Link>}
      <Link className="mobile-registry-link" href={route === '/' ? '#registry' : '/#registry'}>
        <span className="stack">
          <Both k={route === '/map' ? 'browseRegistry' : 'navDirectory'} />
        </span>
        <Icon name="arrowRight" size={16} />
      </Link>
    </nav>
  )
}

export function Header() {
  const { t } = useApp()
  const { route } = useRouter()
  return (
    <header className="site-header" data-intro="header">
      <div className="header-brand">
        <Logo />
        <Disclaimer />
      </div>
      <div className="header-controls">
        {route !== '/map' && (
          <Link className="header-map" href="/map" aria-label={t('mapTitle')}>
            <Icon name="map" size={19} /><span>{t('mapShort')}</span>
          </Link>
        )}
        <Link className="btn btn-primary header-cta" href={route === '/' ? '#registry' : '/#registry'}>
          <span className="stack">
            <Both k="browseRegistry" />
          </span>
          <Icon name="arrowRight" size={17} />
        </Link>
        <LangToggle />
        <LangSwitch />
        <LangAlternates />
        <ThemeToggle />
      </div>
    </header>
  )
}
