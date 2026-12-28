import * as m from 'motion/react-m'
import { useApp } from '../state'
import { portalById } from '../data/portals'
import { spring } from '../lib/motion'

function PassportArt() {
  return (
    <svg className="feat-art passport-art" viewBox="0 0 220 260" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="pp-cover" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8a1c2b" />
          <stop offset="1" stopColor="#5c0f1c" />
        </linearGradient>
        <linearGradient id="pp-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f1d48a" />
          <stop offset="1" stopColor="#c49a3c" />
        </linearGradient>
      </defs>
      <g transform="rotate(-9 110 130)">
        <rect x="38" y="22" width="150" height="214" rx="12" fill="rgba(0,12,31,.18)" transform="translate(8 10)" />
        <rect x="38" y="22" width="150" height="214" rx="12" fill="url(#pp-cover)" />
        <rect x="46" y="30" width="134" height="198" rx="8" fill="none" stroke="url(#pp-gold)" strokeOpacity=".5" />
        <text x="113" y="66" textAnchor="middle" fill="url(#pp-gold)" fontFamily="'Noto Serif Devanagari Variable', serif" fontSize="17" fontWeight="600">नेपाल</text>
        <text x="113" y="84" textAnchor="middle" fill="url(#pp-gold)" fontFamily="'Instrument Sans Variable', sans-serif" fontSize="10" letterSpacing="3">NEPAL</text>
        <circle cx="113" cy="134" r="28" fill="none" stroke="url(#pp-gold)" strokeWidth="2" />
        <path d="M92 142 L104 122 L111 132 L119 116 L134 142Z" fill="url(#pp-gold)" />
        <text x="113" y="196" textAnchor="middle" fill="url(#pp-gold)" fontFamily="'Noto Serif Devanagari Variable', serif" fontSize="15" fontWeight="600">राहदानी</text>
        <text x="113" y="213" textAnchor="middle" fill="url(#pp-gold)" fontFamily="'Instrument Sans Variable', sans-serif" fontSize="9" letterSpacing="3">PASSPORT</text>
        <rect x="104" y="220" width="18" height="10" rx="2" fill="none" stroke="url(#pp-gold)" strokeWidth="1.2" />
      </g>
    </svg>
  )
}

function SearchArt() {
  const chips = [
    ['malpot', 'मालपोत'],
    ['loksewa', 'लोक सेवा'],
    ['rahadani', 'राहदानी'],
  ]
  return (
    <div className="feat-art chips-art" aria-hidden="true">
      {chips.map(([en, ne], i) => (
        <span className="chip-pair" key={en} style={{ ['--i' as string]: i }}>
          <span className="chip">{en}</span>
          <span className="chip-eq">=</span>
          <span className="chip ne">{ne}</span>
        </span>
      ))}
    </div>
  )
}

export function Featured() {
  const { t, setPaletteOpen } = useApp()
  const form = portalById.get('emrtds')!
  const dept = portalById.get('passport')!
  return (
    <section className="section featured" aria-label={t('navTasks')}>
      <article className="feat-card" data-reveal>
        <div className="feat-copy">
          <span className="badge">{t('featPassportBadge')}</span>
          <h2 className="feat-title">{t('featPassportTitle')}</h2>
          <div className="feat-actions">
            <m.a
              className="btn btn-primary btn-lg"
              href={form.url}
              target="_blank"
              rel="noopener noreferrer"
              whileTap={{ scale: 0.96 }}
              transition={spring.snappy}
            >
              {t('featPassportCta')}
              <span className="sr-only"> ({t('opensNewTab')})</span>
            </m.a>
            <a className="text-link" href={dept.url} target="_blank" rel="noopener noreferrer">
              {t('featPassportMore')}
              <span className="sr-only"> ({t('opensNewTab')})</span>
            </a>
          </div>
        </div>
        <PassportArt />
      </article>
      <article className="feat-card" data-reveal>
        <div className="feat-copy">
          <span className="badge">{t('featSearchBadge')}</span>
          <h2 className="feat-title">{t('featSearchTitle')}</h2>
          <div className="feat-actions">
            <m.button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => setPaletteOpen(true)}
              whileTap={{ scale: 0.96 }}
              transition={spring.snappy}
            >
              {t('featSearchCta')}
            </m.button>
          </div>
        </div>
        <SearchArt />
      </article>
    </section>
  )
}
