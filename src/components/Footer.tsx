import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useApp } from '../state'
import { checks } from '../data/checks'
import { num } from '../i18n'
import { Icon } from './Icons'
import { Link } from '../lib/router'

const WORD = 'Nepali Registry'

function Laurel({ flip = false }: { flip?: boolean }) {
  return (
    <svg width="26" height="64" viewBox="0 0 26 64" aria-hidden="true" focusable="false" style={flip ? { transform: 'scaleX(-1)' } : undefined}>
      <path d="M20 4 C6 18 6 44 20 60" fill="none" stroke="currentColor" strokeWidth="1.6" />
      {[10, 18, 26, 34, 42, 50].map((y, i) => (
        <ellipse key={y} cx={i < 3 ? 11 - i * 0.6 : 10 + (i - 3) * 0.8} cy={y} rx="6" ry="2.6" transform={`rotate(-38 ${10} ${y})`} fill="currentColor" />
      ))}
    </svg>
  )
}

export function Footer() {
  const { t, lang, submissions } = useApp()
  const portals = submissions.directory
  const ref = useRef<HTMLElement>(null)
  const live = portals.filter((p) => (checks[p.id]?.status ?? p.verified) === 'http').length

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
          <span className="ch" key={i} aria-hidden="true">{c === ' ' ? '\u00a0' : c}</span>
        ))}
      </p>
      <div className="foot-row">
        <p className="foot-left">{t('footLeft')}</p>
        <div className="foot-center">
          <Laurel />
          <p>{t('footCenter')}</p>
          <Laurel flip />
        </div>
        <p className="foot-right">{t('footRight')}</p>
      </div>
      <div className="foot-links">
        <Link href="/#registry">{t('navDirectory')}</Link>
        <Link href="/map">{t('mapTitle')}</Link>
        <Link href="/method">{t('navHow')}</Link>
        <Link href="/#submit">{t('submitLink')}</Link>
        <a href="https://github.com/netshcodes/nepaliregistry" target="_blank" rel="noopener noreferrer">
          <Icon name="github" size={15} /> {t('source')}
        </a>
        <a href="https://x.com/netshcodes" target="_blank" rel="noopener noreferrer">
          @netshcodes
          <span className="sr-only">{lang === 'ne' ? ', X मा netsh, नयाँ ट्याबमा खुल्छ' : ', netsh on X, opens in a new tab'}</span>
        </a>
        <span className="foot-status">
          <span className="dot" aria-hidden="true" /> {num(live, lang)} {t('footStatus')} · {num(portals.length - live, lang)} {t('footDns')}
        </span>
      </div>
      <p className="foot-disclaimer">
        <Icon name="info" size={14} aria-hidden="true" />
        <span>{t('bannerMore')}</span>
      </p>
    </footer>
  )
}
