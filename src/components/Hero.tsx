import { Fragment, useEffect, useRef, useState } from 'react'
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

gsap.registerPlugin(useGSAP, ScrollTrigger)

const EXAMPLES = ['passport', 'malpot', 'लोक सेवा', 'PAN', 'nagarikta', 'license', 'राहदानी', 'visa']

function Ridge() {
  return (
    <svg className="ridge" viewBox="0 0 1440 260" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path
        className="ridge-far"
        d="M0 190 L90 150 L150 168 L230 96 L280 128 L340 70 L395 112 L450 88 L520 140 L600 60 L650 92 L700 44 L760 104 L830 80 L900 126 L960 74 L1030 118 L1090 66 L1150 108 L1220 90 L1290 132 L1360 104 L1440 140 L1440 260 L0 260Z"
      />
      <path
        className="ridge-snow"
        d="M600 60 L618 78 L608 76 L600 86 L590 74 L582 80Z M700 44 L722 66 L710 63 L700 74 L690 62 L680 68Z M1090 66 L1108 84 L1098 81 L1090 90 L1081 80 L1074 84Z M340 70 L356 88 L346 85 L340 94 L332 84 L325 89Z"
      />
      <path
        className="ridge-near"
        d="M0 230 L120 196 L210 214 L320 170 L420 206 L520 176 L640 214 L760 182 L880 218 L990 184 L1110 212 L1230 178 L1340 206 L1440 190 L1440 260 L0 260Z"
      />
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
        </div>
        <Ridge />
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
