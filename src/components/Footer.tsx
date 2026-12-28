import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useApp } from '../state'
import { portals } from '../data/portals'
import { num } from '../i18n'
import { Icon } from './Icons'
import { DhakaBand } from './Dhaka'

const WORD = 'NepaliRegistry'

/** A sprig of laliguras, the rhododendron that is Nepal's national flower. */
function Laliguras({ flip = false }: { flip?: boolean }) {
  return (
    <svg className="laliguras" width="30" height="64" viewBox="0 0 30 64" aria-hidden="true" focusable="false" style={flip ? { transform: 'scaleX(-1)' } : undefined}>
      <path d="M21 62 C14 48 12 32 15 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      {[
        [17, 52, -30],
        [12, 44, 32],
        [16, 36, -34],
        [11, 29, 36],
      ].map(([x, y, r]) => (
        <ellipse key={y} cx={x} cy={y} rx="6.5" ry="3" transform={`rotate(${r} ${x} ${y})`} fill="currentColor" />
      ))}
      <g className="petals">
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx="15" cy="7.5" rx="3.4" ry="4.6" transform={`rotate(${a} 15 12)`} />
        ))}
        <circle cx="15" cy="12" r="1.8" className="pistil" />
      </g>
    </svg>
  )
}

export function Footer() {
  const { t, lang } = useApp()
  const ref = useRef<HTMLElement>(null)
  const live = portals.filter((p) => p.verified === 'http').length

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.wordmark .ch', {
          yPercent: 60,
          opacity: 0,
          stagger: 0.035,
          ease: 'power4.out',
          duration: 1,
          scrollTrigger: { trigger: '.wordmark', start: 'top 92%', end: 'bottom 70%', scrub: 0.8 },
        })
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  return (
    <footer className="site-footer" ref={ref}>
      <p className="wordmark">
        <span className="sr-only">{WORD}</span>
        {WORD.split('').map((c, i) => (
          <span className="ch" key={i} aria-hidden="true">{c}</span>
        ))}
      </p>
      <DhakaBand className="foot-trim" />
      <div className="foot-row">
        <p className="foot-left">{t('footLeft')}</p>
        <div className="foot-center">
          <Laliguras />
          <p>{t('footCenter')}</p>
          <Laliguras flip />
        </div>
        <p className="foot-right">{t('footRight')}</p>
      </div>
      <div className="foot-links">
        <a href="#how">{t('navHow')}</a>
        <a href="https://github.com/netshcodes/nepaliregistry" target="_blank" rel="noopener noreferrer">
          <Icon name="github" size={15} /> {t('source')}
        </a>
        <span className="foot-status">
          <span className="dot" aria-hidden="true" /> {num(live, lang)} {t('footStatus')} · {num(portals.length - live, lang)} {t('footDns')}
        </span>
      </div>
    </footer>
  )
}
