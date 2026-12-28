import { useRef, type CSSProperties } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useApp } from '../state'
import { portals } from '../data/portals'
import { num, numPad } from '../i18n'
import { Icon } from './Icons'
import { Logo } from './Header'

const LINES = 7

/** Gently undulating horizontal contours, each offset so the band reads as a hillside in section. */
function bandPath(k: number) {
  const y0 = 30 + k * 18
  let d = ''
  for (let x = 0; x <= 1440; x += 24) {
    const y =
      y0 +
      14 * Math.sin(x / 190 + k * 0.55) +
      8 * Math.sin(x / 83 - k * 0.8) -
      22 * Math.exp(-(((x - 1010) / 260) ** 2)) * (1 - k / LINES)
    d += `${x === 0 ? 'M' : 'L'}${x} ${y.toFixed(1)}`
  }
  return d
}

const BAND = Array.from({ length: LINES }, (_, k) => bandPath(k))

export function Footer() {
  const { t, lang } = useApp()
  const ref = useRef<HTMLElement>(null)
  const live = portals.filter((p) => p.verified === 'http').length

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          '.foot-band path',
          { strokeDashoffset: 1 },
          {
            strokeDashoffset: 0,
            ease: 'none',
            stagger: 0.06,
            scrollTrigger: { trigger: '.foot-band', start: 'top bottom', end: 'bottom 55%', scrub: 0.8 },
          },
        )
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  const sections: Array<[string, string]> = [
    ['#tasks', t('navTasks')],
    ['#directory', t('navDirectory')],
    ['#how', t('navHow')],
  ]

  return (
    <footer className="site-footer" ref={ref}>
      <svg className="foot-band" viewBox="0 0 1440 170" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        {BAND.map((d, k) => (
          <path key={k} d={d} pathLength={1} className={k === 3 ? 'index' : undefined} style={{ '--k': k } as CSSProperties} />
        ))}
      </svg>
      <div className="foot-grid">
        <div className="foot-brand">
          <Logo id="foot-logo" />
          <p>{t('footAbout')}</p>
        </div>
        <nav className="foot-col" aria-labelledby="foot-sections">
          <h2 className="foot-h" id="foot-sections">{t('primaryNav')}</h2>
          <ul>
            {sections.map(([href, label], i) => (
              <li key={href}>
                <a href={href}>
                  <span className="nav-num" aria-hidden="true">{numPad(i + 1, lang)}</span> {label}
                </a>
              </li>
            ))}
            <li>
              <a href="#directory" onClick={() => window.dispatchEvent(new CustomEvent('nr:tab', { detail: 'bookmarked' }))}>
                <Icon name="bookmark" size={14} /> {t('navBookmarks')}
              </a>
            </li>
          </ul>
        </nav>
        <div className="foot-col">
          <h2 className="foot-h">{t('shortcuts')}</h2>
          <ul className="foot-keys">
            <li><kbd>/</kbd> {t('scSearch')}</li>
            <li><kbd>←</kbd><kbd>→</kbd> {t('scCards')}</li>
            <li><kbd>B</kbd> {t('scBookmark')}</li>
            <li><kbd>C</kbd> {t('scCopy')}</li>
          </ul>
        </div>
        <div className="foot-col">
          <h2 className="foot-h">{t('footRegister')}</h2>
          <ul className="foot-status">
            <li><span className="status status-http" aria-hidden="true" /> {num(live, lang)} {t('footStatus')}</li>
            <li><span className="status status-dns" aria-hidden="true" /> {num(portals.length - live, lang)} {t('footDns')}</li>
            <li>{t('footChecked')}</li>
          </ul>
        </div>
      </div>
      <div className="foot-base">
        <p>{t('footLeft').replace('\n', ' ')}</p>
        <a href="https://github.com/netshcodes/nepaliregistry" target="_blank" rel="noopener noreferrer">
          <Icon name="github" size={15} /> {t('source')}
          <span className="sr-only"> ({t('opensNewTab')})</span>
        </a>
      </div>
    </footer>
  )
}
