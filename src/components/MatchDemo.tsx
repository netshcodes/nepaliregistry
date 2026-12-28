import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { AnimatePresence, useInView } from 'motion/react'
import * as m from 'motion/react-m'
import { useApp } from '../state'
import { hostOf, portalById, portals, type Portal } from '../data/portals'
import { highlightRanges, normalize, search } from '../lib/fuzzy'
import { num } from '../i18n'
import { Link } from '../lib/router'
import { Icon } from './Icons'
import { Both } from './Both'
import { spring } from '../lib/motion'

type Script = 'roman' | 'deva' | 'english'

const DEMO = ['malpot', 'मालपोत', 'nagarikta', 'passport', 'loksewa']
const POOL = ['dolma', 'moha', 'passport', 'psc']
const SLOTS = POOL.length
/** Card height plus gap, in px; matches --slot and the list gap in the stylesheet. */
const SLOT_STEP = 94
const DEVANAGARI = /[\u0900-\u097F]/

const SCRIPT_LABEL: Record<Script, { en: string; ne: string }> = {
  roman: { en: 'Romanized', ne: 'रोमन' },
  deva: { en: 'देवनागरी', ne: 'देवनागरी' },
  english: { en: 'English', ne: 'अंग्रेजी' },
}

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'
const subscribeReducedMotion = (onChange: () => void) => {
  const mq = window.matchMedia(REDUCED_MOTION)
  mq.addEventListener('change', onChange)
  return () => mq.removeEventListener('change', onChange)
}
/** Prerender and the hydration render both report no preference, so the markup matches. */
const reducedMotionServer = () => false
const reducedMotionClient = () => window.matchMedia(REDUCED_MOTION).matches

const graphemes = (s: string) =>
  typeof Intl !== 'undefined' && 'Segmenter' in Intl
    ? [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(s)].map((x) => x.segment)
    : Array.from(s)

function scriptOf(query: string, top?: Portal): Script {
  if (DEVANAGARI.test(query)) return 'deva'
  if (top && normalize(top.nameEn).includes(normalize(query))) return 'english'
  return 'roman'
}

/** The field a match came from, for the highlighted line under the card name. */
function matchedText(p: Portal, query: string, lang: 'en' | 'ne') {
  const q = normalize(query)
  if (!q) return null
  const fields = DEVANAGARI.test(q) ? [p.nameNe, p.descNe] : [...p.keywords, p.nameEn, lang === 'ne' ? p.descNe : p.descEn]
  return fields.find((f) => highlightRanges(f, query).length) ?? null
}

function Marked({ text, query }: { text: string; query: string }) {
  const ranges = highlightRanges(text, query)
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

/**
 * "Type it how you say it": a search pill that types real queries on its own and a small
 * registry preview that reorders to the real fuzzy matches. Typing takes over from the demo.
 */
export function MatchDemo() {
  const { t, lang, index } = useApp()
  const reduce = useSyncExternalStore(subscribeReducedMotion, reducedMotionClient, reducedMotionServer)
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { amount: 0.35 })
  const [query, setQuery] = useState(DEMO[0])
  const [paused, setPaused] = useState(false)
  const [user, setUser] = useState(false)
  const [announce, setAnnounce] = useState('')
  const step = useRef(0)
  const ghostText = useRef<HTMLSpanElement>(null)
  const caret = useRef<HTMLSpanElement>(null)

  // The caret follows the text by transform so the demo's typing never moves a box.
  useLayoutEffect(() => {
    if (caret.current) caret.current.style.transform = `translateX(${ghostText.current?.offsetWidth ?? 0}px)`
  }, [query, user])

  const autoplay = !reduce && !paused && !user && inView

  const hits = useMemo(() => (query.trim() ? search(index, query, SLOTS).map((h) => h.portal) : []), [index, query])
  // Always exactly SLOTS cards: matches first, then the resting examples as dimmed fillers.
  const cards = useMemo(() => {
    const rest = POOL.map((id) => portalById.get(id)!).filter((p) => !hits.includes(p))
    return [...hits, ...rest].slice(0, SLOTS)
  }, [hits])
  const script = scriptOf(query, hits[0])

  useEffect(() => {
    if (!autoplay) return
    // The first client render still assumes motion is allowed, so this effect can run once
    // before the reduced-motion preference is applied. Do not start typing in that case.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let alive = true
    let timer = 0
    const sleep = (ms: number) => new Promise<void>((r) => (timer = window.setTimeout(r, ms)))
    ;(async () => {
      while (alive) {
        const word = DEMO[step.current]
        const g = graphemes(word)
        for (let i = 1; i <= g.length && alive; i++) {
          setQuery(g.slice(0, i).join(''))
          await sleep(110)
        }
        if (!alive) return
        const top = search(index, word, 1)[0]?.portal
        setAnnounce(`${word}: ${top ? (lang === 'ne' ? top.nameNe : top.nameEn) : t('noMatches')}`)
        await sleep(1800)
        for (let i = g.length - 1; i >= 0 && alive; i--) {
          setQuery(g.slice(0, i).join(''))
          await sleep(40)
        }
        await sleep(300)
        step.current = (step.current + 1) % DEMO.length
      }
    })()
    return () => {
      alive = false
      window.clearTimeout(timer)
    }
  }, [autoplay, index, lang, t])

  const takeOver = (value: string) => {
    setUser(true)
    setQuery(value)
  }

  const playing = !reduce && !paused && !user

  return (
    <section ref={ref} className="section match" aria-labelledby="match-title">
      <div className="match-grid" data-reveal>
        <div className="match-copy">
          <span className="badge">{t('featSearchBadge')}</span>
          <h2 id="match-title" className="feat-title stack">
            <Both k="featSearchTitle" />
          </h2>

          <div className={`match-field${user ? ' is-user' : ''}`}>
            <Icon name="search" size={20} className="match-field-icon" />
            <input
              type="search"
              className="match-input"
              value={query}
              aria-label={t('matchLabel')}
              aria-controls="match-results"
              enterKeyHint="search"
              spellCheck={false}
              autoComplete="off"
              onFocus={(e) => {
                setUser(true)
                e.currentTarget.select()
              }}
              onBlur={() => !query.trim() && setUser(false)}
              onChange={(e) => takeOver(e.target.value)}
            />
            {!user && (
              <span className="match-ghost" aria-hidden="true">
                <span ref={ghostText} className="match-ghost-text">
                  {query}
                </span>
                <span ref={caret} className="match-caret" />
              </span>
            )}
            <span className="match-script" aria-hidden="true">
              <AnimatePresence mode="popLayout" initial={false}>
                <m.span
                  key={script}
                  className={script === 'deva' ? 'ne' : undefined}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                >
                  {SCRIPT_LABEL[script][lang]}
                </m.span>
              </AnimatePresence>
            </span>
          </div>

          <div className="match-row">
            <ul className="match-examples" role="list" aria-label={t('matchExamples')}>
              {DEMO.map((q) => (
                <li key={q}>
                  <button type="button" className={DEVANAGARI.test(q) ? 'ne' : undefined} aria-pressed={user && query === q} onClick={() => takeOver(q)}>
                    {q}
                  </button>
                </li>
              ))}
            </ul>
            {!reduce && (
              <button
                type="button"
                className="match-pause"
                aria-pressed={!playing}
                onClick={() => {
                  if (playing) setPaused(true)
                  else {
                    setPaused(false)
                    setUser(false)
                  }
                }}
              >
                <Icon name={playing ? 'pause' : 'play'} size={14} />
                <span className="match-pause-label">
                  <span className={playing ? undefined : 'is-off'}>{t('pauseDemo')}</span>
                  <span className={playing ? 'is-off' : undefined}>{t('playDemo')}</span>
                </span>
              </button>
            )}
          </div>
          <p className="sr-only" aria-live="polite" aria-atomic="true">
            {(() => {
              const msg = user ? `${num(hits.length, lang)} ${t(hits.length === 1 ? 'resultCount' : 'resultsCount')}` : announce
              return <span key={msg}>{msg}</span>
            })()}
          </p>
        </div>

        <div className="match-preview">
          <p className="match-preview-head">
            <span>{t('registry')}</span>
            <span>
              {num(portals.length, lang)} {t('registryShort')}
            </span>
          </p>
          <ul id="match-results" className="match-cards" role="list">
            {cards.map((p, i) => {
              const matched = hits.includes(p)
              const line = matched ? matchedText(p, query, lang) : null
              return (
                <m.li
                  key={p.id}
                  initial={{ opacity: 0, y: i * SLOT_STEP }}
                  animate={{ opacity: 1, y: i * SLOT_STEP }}
                  transition={spring.soft}
                  className={`match-card${matched ? ' is-match' : ''}${matched && i === 0 ? ' is-top' : ''}`}
                >
                  <a href={p.url} target="_blank" rel="noopener noreferrer">
                    <span className={`match-card-name${lang === 'ne' ? ' ne' : ''}`}>{lang === 'ne' ? p.nameNe : p.nameEn}</span>
                    <span className="match-card-line">
                      {line ? (
                        <span key={query} className={DEVANAGARI.test(line) ? 'ne' : undefined}>
                          <Marked text={line} query={query} />
                        </span>
                      ) : (
                        hostOf(p.url)
                      )}
                    </span>
                    <span className="sr-only"> ({t('opensNewTab')})</span>
                    <Icon name="arrowUpRight" size={16} className="match-card-go" aria-hidden="true" />
                  </a>
                </m.li>
              )
            })}
          </ul>
          <Link className="btn btn-primary btn-lg match-cta" href="#registry">
            {t('browseFullRegistry')}
            <Icon name="arrowRight" size={18} />
          </Link>
        </div>
      </div>
    </section>
  )
}
