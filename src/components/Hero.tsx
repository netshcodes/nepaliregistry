import { useRef, type CSSProperties } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { useApp } from '../state'
import { Header } from './Header'
import { SearchPill } from './SearchPill'
import { FlagBadge, RegistryBadge } from './TitleBadges'
import { MobileRegistryLink } from './Header'
import { Both } from './Both'

gsap.registerPlugin(useGSAP, ScrollTrigger)

/**
 * West to east, as on a map of Nepal; x and y are in the ridge's 1440×260 viewBox.
 * The centre stays low and unlabelled so the search above it stays clear.
 * `show` is the narrowest layout that labels the peak: xs (always), md (≥768px) or lg (≥1200px).
 * Phones show only the xs peaks, dots included, over a calmer ridge.
 * Alternating `lift`s and edge-anchored labels keep neighbours from overlapping at any width.
 */
const PEAKS = [
  { x: 92, y: 66, en: 'Dhaulagiri', ne: 'धौलागिरि', m: '8,167', show: 'md', lift: 30, align: 'start' },
  { x: 196, y: 82, en: 'Annapurna', ne: 'अन्नपूर्ण', m: '8,091', show: 'xs', lift: 56, align: 'center' },
  { x: 304, y: 90, en: 'Manaslu', ne: 'मनास्लु', m: '8,163', show: 'lg', lift: 30, align: 'center' },
  { x: 1112, y: 36, en: 'Everest', ne: 'सगरमाथा', m: '8,849', show: 'xs', lift: 50, align: 'center' },
  { x: 1232, y: 62, en: 'Makalu', ne: 'मकालु', m: '8,485', show: 'lg', lift: 24, align: 'center' },
  { x: 1358, y: 50, en: 'Kangchenjunga', ne: 'कञ्चनजङ्घा', m: '8,586', show: 'md', lift: 40, align: 'end' },
] as const

const FAR =
  'M0 196 L48 150 L92 66 L136 118 L164 104 L196 82 L240 128 L270 116 L304 90 L352 138 L430 120 L520 152 L600 128 L700 160 L800 134 L900 152 L980 122 L1040 130 L1112 36 L1150 84 L1172 76 L1200 104 L1232 62 L1290 118 L1322 98 L1358 50 L1400 108 L1440 126 L1440 260 L0 260Z'

const SNOW = PEAKS.map(({ x, y }) => `M${x} ${y} L${x + 14} ${y + 18} L${x + 6} ${y + 15} L${x} ${y + 22} L${x - 6} ${y + 14} L${x - 14} ${y + 18}Z`).join(' ')

/** The phone ridge: two soft summits under the two labelled peaks and little else. */
const CALM_FAR =
  'M0 178 C70 150 150 92 196 82 C246 94 320 150 450 162 C600 174 760 156 900 128 C1000 104 1070 58 1112 36 C1162 62 1270 118 1440 142 L1440 260 L0 260Z'
const CALM_NEAR = 'M0 224 C240 198 480 230 720 210 C960 190 1200 226 1440 206 L1440 260 L0 260Z'

function Ridge() {
  return (
    <>
      <svg className="ridge ridge-calm" viewBox="0 0 1440 260" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path className="ridge-far" d={CALM_FAR} />
        <path className="ridge-near" d={CALM_NEAR} />
      </svg>
      <FullRidge />
    </>
  )
}

function FullRidge() {
  return (
    <svg className="ridge ridge-full" viewBox="0 0 1440 260" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id="ridge-clip">
          <path d={FAR} />
        </clipPath>
      </defs>
      <path className="ridge-far" d={FAR} />
      <path className="ridge-snow" d={SNOW} clipPath="url(#ridge-clip)" />
      <path
        className="ridge-near"
        d="M0 230 L120 196 L210 214 L320 170 L420 206 L520 176 L640 214 L760 182 L880 218 L990 184 L1110 212 L1230 178 L1340 206 L1440 190 L1440 260 L0 260Z"
      />
    </svg>
  )
}

/** Decorative peak markers in HTML over the stretched ridge, so the type stays crisp at any width. */
function Peaks() {
  const { lang } = useApp()
  return (
    <div className="peaks" aria-hidden="true" key={lang}>
      {PEAKS.map((p, i) => (
        <span
          key={p.en}
          className={`peak peak-${p.en.toLowerCase()} show-${p.show} align-${p.align}`}
          style={{ left: `${(p.x / 1440) * 100}%`, top: `${(p.y / 260) * 100}%`, '--lift': `${p.lift}px`, '--i': i } as CSSProperties}
        >
          <span className="peak-label">
            <span className={lang === 'ne' ? 'ne' : undefined}>{lang === 'ne' ? p.ne : p.en}</span>
            <span className="peak-m">{p.m}</span>
          </span>
        </span>
      ))}
    </div>
  )
}

/** The headline with a waving flag after its first word and the registry badge after its last. */
function HeroTitle({ text, ghost }: { text: string; ghost?: boolean }) {
  const lines = text.split(/(?<=,)\s+/)
  const total = lines.reduce((n, l) => n + l.split(' ').length, 0)
  let n = 0
  return (
    <>
      {lines.map((line) => (
        <span className="title-line" key={line}>
          {line.split(' ').map((w, i, arr) => {
            const at = n++
            return (
              <span key={`${w}-${i}`}>
                <span className="word-mask">
                  <span className="word" style={{ animationDelay: `${0.12 + 0.08 * at}s` }}>
                    {w}
                  </span>
                </span>
                {at === 0 && (
                  <>
                    {' '}
                    {ghost ? <span className="title-badge flag-badge" /> : <FlagBadge />}
                  </>
                )}
                {at === total - 1 && (
                  <>
                    {' '}
                    {ghost ? <span className="title-badge reg-badge" /> : <RegistryBadge />}
                  </>
                )}
                {i < arr.length - 1 ? ' ' : ''}
              </span>
            )
          })}
        </span>
      ))}
    </>
  )
}

export function Hero() {
  const { lang } = useApp()
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.to(['.ridge', '.peaks'], {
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

  return (
    <div className="hero-wrap" ref={root} id="top">
      <section className="hero-panel" aria-labelledby="hero-title">
        <div className="hero-sky" aria-hidden="true">
          <span className="cloud c1" />
          <span className="cloud c2" />
          <span className="cloud c3" />
        </div>
        <Ridge />
        <Peaks />
        <Header />
        <div className="hero-inner">
          <h1 id="hero-title" className="hero-title stack" key={lang}>
            <Both k="heroTitle" render={(text, _l, active) => <HeroTitle text={text} ghost={!active} />} />
          </h1>
          <p className="hero-sub stack">
            <Both k="heroSub" />
          </p>
          <SearchPill />
          <MobileRegistryLink />
        </div>
      </section>
    </div>
  )
}
