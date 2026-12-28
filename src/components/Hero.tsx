import { Fragment, useEffect, useRef, useState, type CSSProperties } from 'react'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { useApp } from '../state'
import { Header } from './Header'
import { useModKey } from '../lib/platform'
import { Icon } from './Icons'
import { EASE_OUT } from '../lib/motion'
import { DhakaBand } from './Dhaka'

gsap.registerPlugin(useGSAP, ScrollTrigger)

const EXAMPLES = ['passport', 'malpot', 'लोक सेवा', 'PAN', 'nagarikta', 'license', 'राहदानी', 'visa']

function Ridge() {
  return (
    <svg className="ridge" viewBox="0 0 1440 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <g className="ridge-layer" data-depth="6">
        <path
          className="ridge-far"
          d="M0 170 L60 150 L110 160 L170 120 L210 132 L260 96 L300 110 L340 84 L372 98 L410 70 L440 82 L470 58 L500 74 L540 50 L566 40 L590 60 L620 52 L660 86 L700 72 L740 100 L790 88 L840 112 L880 94 L930 60 L960 44 L985 56 L1020 48 L1060 80 L1100 72 L1150 104 L1200 92 L1260 120 L1320 108 L1380 132 L1440 124 L1440 260 L0 260Z"
        />
      </g>
      <g className="ridge-layer" data-depth="11">
        <path
          className="ridge-mid"
          d="M0 196 L70 178 L140 186 L220 152 L280 166 L350 134 L410 150 L470 128 L540 148 L610 120 L680 140 L750 116 L820 134 L900 108 L980 92 L1060 104 L1130 86 L1180 70 L1226 38 L1236 60 L1252 26 L1290 84 L1340 112 L1390 136 L1440 148 L1440 260 L0 260Z"
        />
        <path
          className="ridge-snow"
          d="M1226 38 L1233 53 L1228 50 L1224 55 L1219 49 L1212 48Z M1252 26 L1264 44 L1258 41 L1253 47 L1248 42 L1243 46Z"
        />
      </g>
      <g className="ridge-layer" data-depth="18">
        <path
          className="ridge-near"
          d="M0 226 C120 206 220 214 320 208 S520 196 620 206 S820 220 940 204 S1160 196 1260 206 S1400 212 1440 204 L1440 260 L0 260Z"
        />
      </g>
    </svg>
  )
}

/** Faint survey contours around a summit, drifting slowly in the sky behind the headline. */
function contourRing(k: number) {
  const base = 26 + k * 24
  let d = ''
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * Math.PI * 2
    const r = base * (1 + 0.12 * Math.sin(3 * a + k * 0.5) + 0.06 * Math.sin(5 * a + 1.2 + k * 0.3) + 0.04 * Math.sin(2 * a - k * 0.4))
    d += `${i === 0 ? 'M' : 'L'}${(r * Math.cos(a) * 1.1 - k * 4).toFixed(1)} ${(r * Math.sin(a) * 0.82 + k * 5).toFixed(1)}`
  }
  return `${d}Z`
}

const RINGS = Array.from({ length: 7 }, (_, k) => contourRing(k))

function SkyContours() {
  return (
    <svg className="sky-contours" viewBox="-260 -230 520 460" aria-hidden="true" focusable="false">
      {RINGS.map((d, k) => (
        <path key={k} d={d} pathLength={1} style={{ '--k': k } as CSSProperties} />
      ))}
    </svg>
  )
}

function SplitWords({ text }: { text: string }) {
  return (
    <>
      {text.split(' ').map((w, i, arr) => (
        <Fragment key={`${w}-${i}`}>
          <span className="word-mask">
            <span className="word">{w}</span>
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
  const root = useRef<HTMLDivElement>(null)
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
        gsap.to('.ridge', {
          yPercent: 22,
          ease: 'none',
          scrollTrigger: { trigger: '.hero-panel', start: 'top top', end: 'bottom top', scrub: 0.6 },
        })
        gsap.to('.hero-inner', {
          y: 60,
          opacity: 0.2,
          ease: 'none',
          scrollTrigger: { trigger: '.hero-panel', start: 'center 40%', end: 'bottom top', scrub: 0.4 },
        })
      })
      mm.add('(prefers-reduced-motion: no-preference) and (pointer: fine)', () => {
        const layers = gsap.utils.toArray<SVGGElement>('.ridge-layer').map((el) => ({
          depth: Number(el.dataset.depth),
          x: gsap.quickTo(el, 'x', { duration: 1.1, ease: 'power3.out' }),
        }))
        const skyX = gsap.quickTo('.sky-contours', 'x', { duration: 1.6, ease: 'power3.out' })
        const skyY = gsap.quickTo('.sky-contours', 'y', { duration: 1.6, ease: 'power3.out' })
        const onMove = (e: PointerEvent) => {
          const dx = e.clientX / window.innerWidth - 0.5
          const dy = e.clientY / window.innerHeight - 0.5
          layers.forEach((l) => l.x(dx * -l.depth))
          skyX(dx * 10)
          skyY(dy * 8)
        }
        window.addEventListener('pointermove', onMove, { passive: true })
        return () => window.removeEventListener('pointermove', onMove)
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  const openWith = (seed = '') => setPaletteOpen(true, seed)

  return (
    <div className="hero-wrap" ref={root} id="top">
      <section className="hero-panel" aria-labelledby="hero-title">
        <div className="hero-sky" aria-hidden="true">
          <span className="cloud c1" />
          <span className="cloud c2" />
          <span className="cloud c3" />
          <SkyContours />
        </div>
        <Ridge />
        <DhakaBand className="hero-trim" />
        <Header />
        <div className="hero-inner">
          <h1 id="hero-title" className={`hero-title ${lang === 'ne' ? 'is-ne' : ''}`} key={lang}>
            <SplitWords text={t('heroTitle')} />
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
                    initial={{ y: '100%', opacity: 0, filter: 'blur(4px)' }}
                    animate={{ y: '0%', opacity: 1, filter: 'blur(0px)' }}
                    exit={{ y: '-100%', opacity: 0, filter: 'blur(4px)' }}
                    transition={{ duration: 0.45, ease: EASE_OUT }}
                  >
                    “{EXAMPLES[example]}”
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
        </div>
      </section>
    </div>
  )
}
