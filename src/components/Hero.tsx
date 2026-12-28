import { Fragment, useEffect, useRef, useState, type CSSProperties } from 'react'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { useApp } from '../state'
import { useModKey } from '../lib/platform'
import { Icon } from './Icons'
import { EASE_OUT } from '../lib/motion'
import { portals } from '../data/portals'
import { num } from '../i18n'

gsap.registerPlugin(useGSAP, ScrollTrigger)

const EXAMPLES = ['passport', 'malpot', 'लोक सेवा', 'PAN', 'nagarikta', 'license', 'राहदानी', 'visa']

const RINGS = 11
const CX = 250
const CY = 236

/** Closed, wobbly rings that drift down-slope as they widen, like a survey sheet of one peak. */
function contourPath(k: number) {
  const base = 16 + k * 19
  const cx = CX - k * 3.2
  const cy = CY + k * 4.4
  const steps = 96
  let d = ''
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2
    const r =
      base *
      (1 +
        0.13 * Math.sin(3 * a + k * 0.42) +
        0.07 * Math.sin(5 * a + 1.3 + k * 0.2) +
        0.05 * Math.sin(2 * a - k * 0.31) +
        (k > 6 ? 0.04 * Math.sin(7 * a + k) : 0))
    const x = cx + r * Math.cos(a) * 1.08
    const y = cy + r * Math.sin(a) * 0.94
    d += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`
  }
  return `${d}Z`
}

const CONTOURS = Array.from({ length: RINGS }, (_, k) => contourPath(k))

function Contour() {
  const { t } = useApp()
  return (
    <figure className="contour" aria-hidden="true">
      <svg viewBox="0 0 500 500" focusable="false">
        <g className="contour-grid">
          {[100, 200, 300, 400].map((v) => (
            <Fragment key={v}>
              <line x1={v} y1="0" x2={v} y2="500" />
              <line x1="0" y1={v} x2="500" y2={v} />
            </Fragment>
          ))}
        </g>
        <g className="contour-pan">
        {CONTOURS.map((d, k) => (
          <path
            key={k}
            d={d}
            pathLength={1}
            className={k % 5 === 4 ? 'contour-line index' : 'contour-line'}
            style={{ '--k': k } as CSSProperties}
          />
        ))}
        <g className="summit" transform={`translate(${CX} ${CY})`}>
          <path d="M0 -11 L10 6 L-10 6Z" />
          <circle r="22" className="summit-ring" />
        </g>
        </g>
      </svg>
      <figcaption className="contour-label">
        <span className="contour-name">{t('contourLabel')}</span>
        <span className="contour-height">{t('contourHeight')}</span>
        <span className="contour-coords">27.9881° N · 86.9250° E</span>
      </figcaption>
    </figure>
  )
}

function SplitWords({ text, start = 0 }: { text: string; start?: number }) {
  return (
    <>
      {text.split(' ').map((w, i, arr) => (
        <Fragment key={`${w}-${i}`}>
          <span className="word-mask">
            <span className="word" style={{ '--i': start + i } as CSSProperties}>{w}</span>
          </span>
          {i < arr.length - 1 ? ' ' : ''}
        </Fragment>
      ))}
    </>
  )
}

export function Hero() {
  const { t, lang, setPaletteOpen } = useApp()
  const modKey = useModKey()
  const root = useRef<HTMLElement>(null)
  const [example, setExample] = useState(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setInterval(() => setExample((i) => (i + 1) % EXAMPLES.length), 2600)
    return () => window.clearInterval(id)
  }, [])

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.to('.contour svg', {
          yPercent: 10,
          rotate: -4,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.6 },
        })
        gsap.to('.contour-label', {
          yPercent: -40,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.6 },
        })
        gsap.to('.hero-copy', {
          y: 50,
          opacity: 0.25,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'center 35%', end: 'bottom top', scrub: 0.4 },
        })
      })
      mm.add('(prefers-reduced-motion: no-preference) and (pointer: fine)', () => {
        const panX = gsap.quickTo('.contour-pan', 'x', { duration: 1.2, ease: 'power3.out' })
        const panY = gsap.quickTo('.contour-pan', 'y', { duration: 1.2, ease: 'power3.out' })
        const tagX = gsap.quickTo('.contour-label', 'x', { duration: 1.4, ease: 'power3.out' })
        const onMove = (e: PointerEvent) => {
          const dx = e.clientX / window.innerWidth - 0.5
          const dy = e.clientY / window.innerHeight - 0.5
          panX(dx * 14)
          panY(dy * 10)
          tagX(dx * -6)
        }
        window.addEventListener('pointermove', onMove, { passive: true })
        return () => window.removeEventListener('pointermove', onMove)
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  const openWith = (seed = '') => setPaletteOpen(true, seed)
  const titleA = t('heroTitleA')
  const ministries = portals.filter((p) => p.category === 'ministry').length
  const provinces = portals.filter((p) => p.category === 'province').length

  const stats: Array<[string, string]> = [
    [num(portals.length, lang), t('statPortals')],
    [num(ministries, lang), t('statMinistries')],
    [num(provinces, lang), t('statProvinces')],
    [num(2, lang), t('statLanguages')],
  ]

  return (
    <section className="hero" ref={root} id="top" aria-labelledby="hero-title">
      <div className="hero-ledger" aria-hidden="true" />
      <div className="hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="eyebrow-rule" aria-hidden="true" />
            {t('heroEyebrow')}
          </p>
          <h1 id="hero-title" className={`hero-title ${lang === 'ne' ? 'is-ne' : ''}`} key={lang}>
            <SplitWords text={titleA} />{' '}
            <span className="hero-em">
              <SplitWords text={t('heroTitleB')} start={titleA.split(' ').length} />
            </span>
          </h1>
          <p className="hero-sub">{t('heroSub')}</p>
          <button
            type="button"
            className="hero-search"
            aria-label={`${t('searchLabel')} (${modKey} K)`}
            aria-haspopup="dialog"
            onClick={() => openWith()}
            onKeyDown={(e) => {
              if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey && e.key !== ' ' && e.key !== '/') {
                e.preventDefault()
                openWith(e.key)
              }
            }}
          >
            <Icon name="search" size={20} className="hero-search-icon" />
            <span className="hero-search-text" aria-hidden="true">
              {t('tryPrefix')}{' '}
              <span className="example-slot">
                <AnimatePresence mode="popLayout" initial={false}>
                  <m.span
                    key={EXAMPLES[example]}
                    className="example"
                    initial={{ y: '100%', opacity: 0 }}
                    animate={{ y: '0%', opacity: 1 }}
                    exit={{ y: '-100%', opacity: 0 }}
                    transition={{ duration: 0.42, ease: EASE_OUT }}
                  >
                    {EXAMPLES[example]}
                  </m.span>
                </AnimatePresence>
              </span>
            </span>
            <span className="hero-search-keys" aria-hidden="true">
              <kbd>/</kbd>
              <kbd>{modKey} K</kbd>
            </span>
            <span className="hero-search-go" aria-hidden="true">
              <Icon name="arrowRight" size={18} />
            </span>
          </button>
          <p className="hero-note">{t('heroNote')}</p>
        </div>
        <Contour />
      </div>
      <dl className="hero-stats">
        {stats.map(([value, label]) => (
          <div className="stat" key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
