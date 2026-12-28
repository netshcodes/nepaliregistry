'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { portals, type Portal } from '@/data/portals'
import { buildIndex } from './fuzzy'
import { translate, type Key, type Lang } from './i18n'

export type Theme = 'light' | 'dark'

export interface Toast {
  id: number
  message: string
  detail?: string
  tone: 'ok' | 'neutral'
}

function readStored<T>(key: string, fallback: T, valid: (v: unknown) => v is T): T {
  try {
    const raw = localStorage.getItem(key)
    if (raw == null) return fallback
    const parsed: unknown = JSON.parse(raw)
    return valid(parsed) ? parsed : fallback
  } catch {
    return fallback
  }
}

function writeStored(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage unavailable (private mode): keep the value in memory only */
  }
}

const isLang = (v: unknown): v is Lang => v === 'en' || v === 'ne'
const isIdList = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string')

interface AppState {
  ready: boolean
  lang: Lang
  setLang: (l: Lang) => void
  t: (k: Key) => string
  theme: Theme
  toggleTheme: (origin?: { x: number; y: number }) => void
  bookmarks: Set<string>
  toggleBookmark: (p: Portal) => void
  copyUrl: (p: Portal) => Promise<boolean>
  toasts: Toast[]
  dismissToast: (id: number) => void
  paletteOpen: boolean
  openPalette: (seed?: string) => void
  closePalette: () => void
  paletteSeed: string
  index: ReturnType<typeof buildIndex>
}

const Ctx = createContext<AppState | null>(null)

export const useApp = () => {
  const v = useContext(Ctx)
  if (!v) throw new Error('useApp must be used inside <AppProvider>')
  return v
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

function applyTheme(theme: Theme) {
  const root = document.documentElement
  root.dataset.theme = theme
  root.style.colorScheme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0A0D14' : '#0B132B')
}

/**
 * The static HTML is prerendered in English with no bookmarks, so the first client
 * render must match it. Stored preferences are applied right after hydration.
 */
export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false)
  const [lang, setLangState] = useState<Lang>('en')
  const [theme, setThemeState] = useState<Theme>('light')
  const [bookmarkList, setBookmarkList] = useState<string[]>([])
  const [toasts, setToasts] = useState<Toast[]>([])
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [paletteSeed, setPaletteSeed] = useState('')
  const toastId = useRef(0)

  useEffect(() => {
    setLangState(readStored('nr:lang', 'en', isLang))
    setBookmarkList(readStored('nr:bookmarks', [], isIdList))
    setThemeState(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')
    setReady(true)
  }, [])

  useEffect(() => {
    if (!ready) return
    document.documentElement.lang = lang
    document.documentElement.dataset.lang = lang
    document.documentElement.dataset.ready = ''
  }, [lang, ready])

  useEffect(() => {
    const root = document.documentElement
    if (lang === 'ne' || root.classList.contains('ne-fonts')) {
      root.classList.add('ne-fonts')
      return
    }
    const enable = () => root.classList.add('ne-fonts')
    const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(enable, { timeout: 2000 }) : setTimeout(enable, 200))
    if (document.readyState === 'complete') idle()
    else window.addEventListener('load', idle, { once: true })
    return () => window.removeEventListener('load', idle)
  }, [lang])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => {
      if (localStorage.getItem('nr:theme')) return
      const next: Theme = mq.matches ? 'dark' : 'light'
      applyTheme(next)
      setThemeState(next)
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const setLang = useCallback((l: Lang) => {
    setLangState(l)
    writeStored('nr:lang', l)
  }, [])

  const toggleTheme = useCallback(
    (origin?: { x: number; y: number }) => {
      const next: Theme = theme === 'dark' ? 'light' : 'dark'
      const commit = () => {
        applyTheme(next)
        setThemeState(next)
        writeStored('nr:theme', next)
      }
      const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } }
      if (!doc.startViewTransition || prefersReducedMotion()) {
        commit()
        return
      }
      const x = origin?.x ?? window.innerWidth - 48
      const y = origin?.y ?? 36
      const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
      const vt = doc.startViewTransition(commit)
      vt.ready
        .then(() =>
          document.documentElement.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
            { duration: 620, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' },
          ),
        )
        .catch(() => {})
    },
    [theme],
  )

  const t = useMemo(() => translate(lang), [lang])
  const bookmarks = useMemo(() => new Set(bookmarkList), [bookmarkList])
  const index = useMemo(() => buildIndex(portals), [])

  const pushToast = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = ++toastId.current
    setToasts((list) => [...list.slice(-2), { ...toast, id }])
    window.setTimeout(() => setToasts((list) => list.filter((x) => x.id !== id)), 3000)
  }, [])

  const dismissToast = useCallback((id: number) => setToasts((list) => list.filter((x) => x.id !== id)), [])

  const toggleBookmark = useCallback(
    (p: Portal) => {
      const has = bookmarks.has(p.id)
      const next = has ? bookmarkList.filter((x) => x !== p.id) : [...bookmarkList, p.id]
      setBookmarkList(next)
      writeStored('nr:bookmarks', next)
      pushToast({ message: t(has ? 'removed' : 'saved'), detail: lang === 'ne' ? p.nameNe : p.nameEn, tone: has ? 'neutral' : 'ok' })
    },
    [bookmarks, bookmarkList, pushToast, t, lang],
  )

  const copyUrl = useCallback(
    async (p: Portal) => {
      const fallback = () => {
        const ta = document.createElement('textarea')
        ta.value = p.url
        ta.setAttribute('readonly', '')
        ta.style.position = 'fixed'
        ta.style.opacity = '0'
        document.body.appendChild(ta)
        ta.select()
        const ok = document.execCommand('copy')
        ta.remove()
        return ok
      }
      let ok: boolean
      try {
        await navigator.clipboard.writeText(p.url)
        ok = true
      } catch {
        ok = fallback()
      }
      pushToast(ok ? { message: t('copied'), detail: p.url, tone: 'ok' } : { message: t('copyFailed'), tone: 'neutral' })
      return ok
    },
    [pushToast, t],
  )

  const openPalette = useCallback((seed = '') => {
    setPaletteSeed(seed)
    setPaletteOpen(true)
  }, [])
  const closePalette = useCallback(() => setPaletteOpen(false), [])

  const value: AppState = {
    ready,
    lang,
    setLang,
    t,
    theme,
    toggleTheme,
    bookmarks,
    toggleBookmark,
    copyUrl,
    toasts,
    dismissToast,
    paletteOpen,
    openPalette,
    closePalette,
    paletteSeed,
    index,
  }

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
