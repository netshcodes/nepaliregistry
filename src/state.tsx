import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { portals, type Portal } from './data/portals'
import { buildIndex } from './lib/fuzzy'
import { translate, type Key, type Lang } from './i18n'

export type ThemePref = 'system' | 'light' | 'dark'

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

/**
 * With `deferRead`, the first render uses `fallback` so it matches the prerendered
 * HTML during hydration; the stored value is applied right after mount.
 */
function usePersisted<T>(key: string, fallback: T, valid: (v: unknown) => v is T, deferRead = false) {
  const [value, setValue] = useState<T>(() => (deferRead ? fallback : readStored(key, fallback, valid)))
  const loaded = useRef(!deferRead)
  useEffect(() => {
    if (loaded.current) return
    loaded.current = true
    setValue(readStored(key, fallback, valid))
  }, [key, fallback, valid])
  useEffect(() => {
    if (!loaded.current) return
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* storage unavailable (private mode); keep in memory */
    }
  }, [key, value])
  return [value, setValue] as const
}

const isLang = (v: unknown): v is Lang => v === 'en' || v === 'ne'
const isTheme = (v: unknown): v is ThemePref => v === 'system' || v === 'light' || v === 'dark'
const isIdList = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string')

interface AppState {
  lang: Lang
  setLang: (l: Lang) => void
  t: (k: Key) => string
  theme: ThemePref
  setTheme: (t: ThemePref, origin?: { x: number; y: number }) => void
  bookmarks: Set<string>
  toggleBookmark: (p: Portal) => void
  copyUrl: (p: Portal) => void
  toasts: Toast[]
  dismissToast: (id: number) => void
  paletteOpen: boolean
  setPaletteOpen: (open: boolean, initialQuery?: string) => void
  paletteSeed: string
  index: ReturnType<typeof buildIndex>
}

const Ctx = createContext<AppState | null>(null)

export const useApp = () => {
  const v = useContext(Ctx)
  if (!v) throw new Error('useApp outside provider')
  return v
}

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function applyTheme(pref: ThemePref) {
  const dark = pref === 'dark' || (pref === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0b0d12' : '#ffffff')
}

export function AppProvider({ children, hydrating = false }: { children: ReactNode; hydrating?: boolean }) {
  const [lang, setLang] = usePersisted<Lang>('nr:lang', 'en', isLang)
  const [theme, setThemePref] = usePersisted<ThemePref>('nr:theme', 'system', isTheme)
  const [bookmarkList, setBookmarkList] = usePersisted<string[]>('nr:bookmarks', [], isIdList, hydrating)
  const [toasts, setToasts] = useState<Toast[]>([])
  const [paletteOpen, setPaletteOpenState] = useState(false)
  const [paletteSeed, setPaletteSeed] = useState('')
  const toastId = useRef(0)

  const t = useMemo(() => translate(lang), [lang])
  const bookmarks = useMemo(() => new Set(bookmarkList), [bookmarkList])
  const index = useMemo(() => buildIndex(portals), [])

  useEffect(() => {
    const root = document.documentElement
    root.lang = lang === 'ne' ? 'ne' : 'en'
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
    applyTheme(theme)
    if (theme !== 'system') return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => applyTheme('system')
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [theme])

  const setTheme = useCallback(
    (next: ThemePref, origin?: { x: number; y: number }) => {
      const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } }
      if (!doc.startViewTransition || prefersReducedMotion()) {
        setThemePref(next)
        applyTheme(next)
        return
      }
      const x = origin?.x ?? window.innerWidth - 40
      const y = origin?.y ?? 40
      const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
      const vt = doc.startViewTransition(() => {
        setThemePref(next)
        applyTheme(next)
      })
      vt.ready
        .then(() => {
          document.documentElement.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
            { duration: 520, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' },
          )
        })
        .catch(() => {})
    },
    [setThemePref],
  )

  const pushToast = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = ++toastId.current
    setToasts((list) => [...list.slice(-2), { ...toast, id }])
    window.setTimeout(() => setToasts((list) => list.filter((x) => x.id !== id)), 2800)
  }, [])

  const dismissToast = useCallback((id: number) => setToasts((list) => list.filter((x) => x.id !== id)), [])

  const toggleBookmark = useCallback(
    (p: Portal) => {
      const has = bookmarks.has(p.id)
      setBookmarkList((list) => (has ? list.filter((x) => x !== p.id) : [...list, p.id]))
      pushToast({
        message: t(has ? 'removed' : 'saved'),
        detail: lang === 'ne' ? p.nameNe : p.nameEn,
        tone: has ? 'neutral' : 'ok',
      })
    },
    [bookmarks, setBookmarkList, pushToast, t, lang],
  )

  const copyUrl = useCallback(
    (p: Portal) => {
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
      const done = (ok: boolean) =>
        pushToast(ok ? { message: t('copied'), detail: p.url, tone: 'ok' } : { message: t('copyFailed'), tone: 'neutral' })
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(p.url).then(() => done(true), () => done(fallback()))
      else done(fallback())
    },
    [pushToast, t],
  )

  const setPaletteOpen = useCallback((open: boolean, initialQuery = '') => {
    setPaletteSeed(initialQuery)
    setPaletteOpenState(open)
  }, [])

  const value: AppState = {
    lang,
    setLang,
    t,
    theme,
    setTheme,
    bookmarks,
    toggleBookmark,
    copyUrl,
    toasts,
    dismissToast,
    paletteOpen,
    setPaletteOpen,
    paletteSeed,
    index,
  }

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
