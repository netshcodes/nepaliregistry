'use client'

import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Moon, Search, Sun, X } from 'lucide-react'
import { useApp } from '@/lib/store'
import { useFocusTrap } from '@/lib/useFocusTrap'
import { useModKey } from '@/lib/platform'

const ROLL = [
  { en: 'Renew passport', ne: 'राहदानी नवीकरण' },
  { en: 'Check PAN / tax', ne: 'प्यान / कर जाँच' },
  { en: 'Get a driving licence', ne: 'सवारी चालक अनुमतिपत्र' },
  { en: 'Apply for Lok Sewa', ne: 'लोक सेवा आवेदन' },
  { en: 'Find land records', ne: 'जग्गाको अभिलेख' },
  { en: 'Visa & immigration', ne: 'भिसा र अध्यागमन' },
]

export function Logo() {
  const { t, lang } = useApp()
  return (
    <Link href="/" className="group flex shrink-0 items-center gap-2.5 rounded-[10px]" aria-label={t('home')}>
      <img
        src="/logo.webp"
        alt=""
        width={34}
        height={34}
        className="size-[34px] rounded-[9px] shadow-[0_0_0_1px_var(--line),0_4px_12px_-6px_rgb(15_23_48/0.45)] transition-transform duration-500 ease-out-expo group-hover:-rotate-6"
      />
      <span className={`whitespace-nowrap text-ink ${lang === 'ne' ? 'font-deva-serif text-[19px] font-medium' : 'font-serif text-[23px] tracking-[-0.03em]'}`}>
        {lang === 'ne' ? (
          t('brand')
        ) : (
          <>
            Nepali <span className="text-ink-2">Registry</span>
          </>
        )}
      </span>
    </Link>
  )
}

function NeedTo() {
  const { t, lang, openPalette, paletteOpen } = useApp()
  const mod = useModKey()
  const reduce = useReducedMotion()
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const ne = lang === 'ne'

  useEffect(() => {
    if (reduce || paused || paletteOpen) return
    const id = window.setInterval(() => {
      if (!document.hidden) setI((n) => (n + 1) % ROLL.length)
    }, 2600)
    return () => window.clearInterval(id)
  }, [reduce, paused, paletteOpen])

  const item = ROLL[i]

  return (
    <div className="flex min-w-0 flex-1 items-center justify-center gap-3">
      <span aria-hidden="true" className={`hidden shrink-0 text-ink lg:inline ${ne ? 'font-deva-serif text-[18px] font-medium' : 'font-serif text-[21px] tracking-[-0.02em]'}`}>
        {t('needTo')}
      </span>
      <div className="relative h-11 w-full max-w-[440px]">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-ink-3" aria-hidden="true" />
        <input
          type="search"
          readOnly
          aria-label={t('needToLabel')}
          aria-haspopup="dialog"
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          onClick={() => openPalette()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === 'ArrowDown') {
              e.preventDefault()
              openPalette()
            } else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey && e.key !== '/') {
              e.preventDefault()
              openPalette(e.key)
            }
          }}
          className="peer h-full w-full cursor-pointer rounded-full border border-[var(--input-border)] bg-card pl-11 pr-16 text-[15px] text-ink outline-none transition-[border-color,box-shadow] duration-200 hover:border-ink focus-visible:border-primary focus-visible:shadow-[0_0_0_4px_rgb(0_56_147/0.14)]"
        />
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-11 right-16 flex items-center overflow-hidden text-[15px] text-ink-3">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={`${lang}-${i}`}
              initial={{ y: 18, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -18, opacity: 0 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              className="block truncate will-change-transform"
            >
              {ne ? item.ne : item.en}
            </motion.span>
          </AnimatePresence>
        </span>
        <span aria-hidden="true" className="kbd pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
          {mod} K
        </span>
      </div>
    </div>
  )
}

function MenuPanel({ onClose }: { onClose: () => void }) {
  const { t, lang, setLang, theme, toggleTheme, openPalette } = useApp()
  const mod = useModKey()
  const pathname = usePathname()
  const ref = useRef<HTMLDivElement>(null)
  useFocusTrap(ref, true, onClose)

  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('nav a')?.focus({ preventScroll: true })
  }, [])

  const links: Array<[string, string]> = [
    ['/', t('navHome')],
    ['/registry', t('navRegistry')],
    ['/registry#bookmarked', t('navBookmarks')],
    ['/method', t('navMethod')],
  ]

  return (
    <>
      <motion.div
        className="fixed inset-0 z-40 bg-[var(--scrim)]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
      />
      <motion.div
        ref={ref}
        id="site-menu"
        role="dialog"
        aria-modal="true"
        aria-label={t('menu')}
        className="fixed right-3 top-3 z-50 w-[min(380px,calc(100vw-24px))] rounded-[28px] border border-line bg-card p-3 shadow-[var(--shadow-lift)]"
        initial={{ opacity: 0, scale: 0.95, y: -8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: -6, transition: { duration: 0.15 } }}
        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
        style={{ transformOrigin: 'top right' }}
      >
        <div className="flex items-center justify-between gap-2 p-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'ne' : 'en')}
              className="btn btn-quiet h-10 px-4 text-[14px]"
              aria-label={t('langSwitch')}
            >
              <span aria-hidden="true" className={lang === 'en' ? 'font-deva-serif' : ''}>
                {lang === 'en' ? 'नेपाली' : 'English'}
              </span>
            </button>
            <button
              type="button"
              onClick={(e) => toggleTheme({ x: e.clientX, y: e.clientY })}
              className="btn btn-quiet size-10 p-0"
              aria-label={theme === 'dark' ? t('themeToLight') : t('themeToDark')}
            >
              {theme === 'dark' ? <Sun className="size-[18px]" aria-hidden="true" /> : <Moon className="size-[18px]" aria-hidden="true" />}
            </button>
          </div>
          <button type="button" onClick={onClose} className="grid size-10 place-items-center rounded-full text-ink-2 hover:bg-tint-hover hover:text-ink" aria-label={t('close')}>
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        <nav aria-label={t('menu')} className="mt-1 flex flex-col">
          {links.map(([href, label], n) => {
            const current = href === pathname
            return (
              <motion.span key={href} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 420, damping: 30, delay: 0.03 + n * 0.03 }}>
                <Link
                  href={href}
                  onClick={onClose}
                  aria-current={current ? 'page' : undefined}
                  className={`flex items-center justify-between rounded-[18px] px-4 py-3 font-serif text-[26px] tracking-[-0.03em] transition-colors hover:bg-tint ${
                    lang === 'ne' ? 'font-deva-serif text-[22px] tracking-normal' : ''
                  } ${current ? 'text-ink' : 'text-ink-2 hover:text-ink'}`}
                >
                  {label}
                  {current && <span aria-hidden="true" className="size-2 rounded-full bg-crimson" />}
                </Link>
              </motion.span>
            )
          })}
          <button
            type="button"
            onClick={() => {
              onClose()
              openPalette()
            }}
            className="mt-1 flex items-center justify-between rounded-[18px] px-4 py-3 text-left text-[16px] font-medium text-ink-2 hover:bg-tint hover:text-ink"
          >
            {t('search')}
            <span className="kbd">{mod} K</span>
          </button>
        </nav>
        <div className="mt-2 rounded-[20px] bg-panel p-4">
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-3">{t('footShortcuts')}</p>
          <ul className="mt-3 grid gap-2 text-[14px] text-ink-2">
            <li className="flex items-center gap-2">
              <span className="kbd">/</span> {t('scSearch')}
            </li>
            <li className="flex items-center gap-2">
              <span className="kbd">←</span>
              <span className="kbd">→</span> {t('scMove')}
            </li>
            <li className="flex items-center gap-2">
              <span className="kbd">B</span> {t('scBookmark')}
            </li>
            <li className="flex items-center gap-2">
              <span className="kbd">C</span> {t('scCopy')}
            </li>
          </ul>
        </div>
      </motion.div>
    </>
  )
}

export function Header() {
  const { t, lang, setLang, theme, toggleTheme, openPalette } = useApp()
  const [open, setOpen] = useState(false)
  const [solid, setSolid] = useState(false)
  const close = useCallback(() => setOpen(false), [])

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const onTheme = (e: MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    toggleTheme({ x: r.left + r.width / 2, y: r.top + r.height / 2 })
  }

  const iconBtn = 'grid size-11 shrink-0 place-items-center rounded-full text-ink-2 transition-colors hover:bg-tint-hover hover:text-ink'

  return (
    <header className="sticky top-0 z-40">
      {/* The frosted layer is always blurred and only fades, so scrolling never re-animates the blur. */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 border-b border-line bg-canvas/80 backdrop-blur-xl backdrop-saturate-150 transition-[opacity,visibility] duration-300 ${
          solid ? 'visible opacity-100' : 'invisible opacity-0'
        }`}
      />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-ink"
      >
        {t('skip')}
      </a>
      <div className="relative mx-auto flex h-[76px] max-w-[1400px] items-center gap-3 px-[clamp(16px,2.6vw,36px)] sm:gap-5">
        <Logo />
        <div className="hidden min-w-0 flex-1 md:flex">
          <NeedTo />
        </div>
        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <button type="button" onClick={() => openPalette()} className={`${iconBtn} md:hidden`} aria-label={t('search')}>
            <Search className="size-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setLang(lang === 'en' ? 'ne' : 'en')}
            className="hidden h-11 shrink-0 items-center rounded-full px-3.5 text-[15px] font-medium text-ink-2 transition-colors hover:bg-tint-hover hover:text-ink sm:flex"
            aria-label={t('langSwitch')}
          >
            <span aria-hidden="true" className={lang === 'en' ? 'font-deva-serif' : ''}>
              {lang === 'en' ? 'नेपाली' : 'EN'}
            </span>
          </button>
          <button type="button" onClick={onTheme} className={`${iconBtn} hidden overflow-hidden sm:grid`} aria-label={theme === 'dark' ? t('themeToLight') : t('themeToDark')}>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={theme}
                initial={{ y: 18, rotate: -90, opacity: 0 }}
                animate={{ y: 0, rotate: 0, opacity: 1 }}
                exit={{ y: -18, rotate: 90, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                className="grid place-items-center"
              >
                {theme === 'dark' ? <Moon className="size-5" aria-hidden="true" /> : <Sun className="size-5" aria-hidden="true" />}
              </motion.span>
            </AnimatePresence>
          </button>
          <button
            type="button"
            className="btn btn-primary ml-1 h-11 px-[22px]"
            aria-expanded={open}
            aria-controls="site-menu"
            aria-haspopup="dialog"
            onClick={() => setOpen((o) => !o)}
          >
            {t('menu')}
          </button>
        </div>
      </div>
      <AnimatePresence>{open && <MenuPanel onClose={close} />}</AnimatePresence>
    </header>
  )
}
