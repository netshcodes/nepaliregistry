'use client'

import { useState, type MouseEvent } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from 'framer-motion'
import { Moon, Search, Sun } from 'lucide-react'
import { useApp } from '@/lib/store'
import { useModKey } from '@/lib/platform'

export function Mark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 82 100" className={className} aria-hidden="true" focusable="false">
      <path d="M4 2 L78 46 L30 46 L78 98 L4 98 Z" fill="#1C3F94" />
      <path d="M11 13 L60 40 L15 40 L61 91 L11 91 Z" fill="#C8102E" />
      <path d="M17 31 a9 9 0 0 0 18 0 a9 6 0 0 1 -18 0Z" fill="#fff" />
      <circle cx="26" cy="72" r="7" fill="#fff" />
    </svg>
  )
}

export function Header() {
  const { t, lang, setLang, theme, toggleTheme, openPalette } = useApp()
  const mod = useModKey()
  const [solid, setSolid] = useState(false)
  const [night, setNight] = useState(false)
  const light = solid && !night
  const { scrollY, scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 260, damping: 40, mass: 0.4 })

  useMotionValueEvent(scrollY, 'change', (y) => {
    const hero = document.getElementById('top')
    const limit = hero ? hero.offsetHeight - 72 : 480
    setSolid(y > limit)
    let dark = false
    for (const el of document.querySelectorAll('[data-night]')) {
      const r = el.getBoundingClientRect()
      if (r.top <= 40 && r.bottom >= 40) dark = true
    }
    setNight(dark)
  })

  const onTheme = (e: MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    toggleTheme({ x: r.left + r.width / 2, y: r.top + r.height / 2 })
  }

  const link = `rounded-[6px] px-3.5 py-2 text-[14px] font-medium transition-colors ${
    light ? 'text-ink-2 hover:bg-tint hover:text-ink' : 'text-snow/75 hover:bg-snow/10 hover:text-snow'
  }`
  const iconBtn = `grid size-10 place-items-center rounded-[8px] border transition-colors ${
    light ? 'border-line text-ink hover:border-line-strong hover:bg-tint' : 'border-snow/20 text-snow hover:bg-snow/10'
  }`

  return (
    <header
      data-solid={solid || undefined}
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,backdrop-filter,box-shadow] duration-500 ease-out-expo ${
        light
          ? 'border-b border-line bg-canvas/75 backdrop-blur-md backdrop-saturate-150'
          : solid
            ? 'on-night border-b border-snow/10 bg-night/75 backdrop-blur-md backdrop-saturate-150'
            : 'on-night border-b border-transparent'
      }`}
    >
      <a
        href="#registry"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-[6px] focus:bg-crimson focus:px-4 focus:py-2 focus:text-white"
      >
        {t('skip')}
      </a>
      <div
        className={`mx-auto flex max-w-7xl items-center gap-2 px-5 transition-[height] duration-500 ease-out-expo sm:gap-3 sm:px-8 ${solid ? 'h-16' : 'h-20'}`}
      >
        <a href="#top" className="group mr-auto flex items-center gap-3">
          <Mark className="h-8 w-auto transition-transform duration-500 ease-out-expo group-hover:-rotate-6" />
          <span className="flex flex-col leading-none">
            <span className={`font-display text-[25px] tracking-[-0.02em] ${light ? 'text-ink' : 'text-snow'}`}>
              Nepal<span className={light ? 'text-crimson-ink' : 'text-[#ff8a9c]'}>Registry</span>
            </span>
            <span className={`mt-1 hidden font-deva-display text-[11px] sm:block ${light ? 'text-ink-3' : 'text-snow/60'}`} lang="ne">
              नेपाल रजिस्ट्री
            </span>
          </span>
        </a>

        <nav aria-label="Primary" className="hidden items-center md:flex">
          <a href="#tasks" className={link}>
            {t('navTasks')}
          </a>
          <a href="#registry" className={link}>
            {t('navRegistry')}
          </a>
          <a href="#method" className={link}>
            {t('navMethod')}
          </a>
        </nav>

        <button
          type="button"
          onClick={() => openPalette()}
          className={`hidden h-10 items-center gap-2.5 rounded-[8px] border pl-3.5 pr-1.5 text-[14px] transition-colors sm:flex ${
            light ? 'border-line bg-card text-ink-2 hover:border-line-strong' : 'border-snow/20 bg-snow/5 text-snow/80 hover:bg-snow/10'
          }`}
        >
          <Search className="size-4" aria-hidden="true" />
          <span>{t('search')}</span>
          <span className={`ml-2 rounded-[4px] px-2 py-1 font-mono text-[11px] ${light ? 'bg-tint text-ink-2' : 'bg-snow/10 text-snow/80'}`} aria-hidden="true">
            {mod} K
          </span>
        </button>
        <button type="button" onClick={() => openPalette()} className={`${iconBtn} sm:hidden`} aria-label={t('search')}>
          <Search className="size-[18px]" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => setLang(lang === 'en' ? 'ne' : 'en')}
          className={`${iconBtn} w-auto px-3.5 text-[14px] font-semibold`}
          aria-label={t('langSwitch')}
        >
          <span aria-hidden="true" className={lang === 'en' ? 'font-deva-display' : ''}>
            {lang === 'en' ? 'नेपाली' : 'EN'}
          </span>
        </button>

        <button type="button" onClick={onTheme} className={`${iconBtn} overflow-hidden`} aria-label={theme === 'dark' ? t('themeToLight') : t('themeToDark')}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={theme}
              initial={{ y: 18, rotate: -90, opacity: 0 }}
              animate={{ y: 0, rotate: 0, opacity: 1 }}
              exit={{ y: -18, rotate: 90, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 26 }}
              className="grid place-items-center"
            >
              {theme === 'dark' ? <Moon className="size-[18px]" aria-hidden="true" /> : <Sun className="size-[18px]" aria-hidden="true" />}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>
      <motion.div
        aria-hidden="true"
        className="absolute inset-x-0 -bottom-px h-px origin-left bg-gradient-to-r from-crimson via-crimson to-royal"
        style={{ scaleX: progress, opacity: solid ? 1 : 0 }}
      />
    </header>
  )
}
