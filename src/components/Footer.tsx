'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { portals } from '@/data/portals'
import { num } from '@/lib/i18n'
import { useApp } from '@/lib/store'
import { useModKey } from '@/lib/platform'
import { Mark } from './Header'

const WORD = 'NepalRegistry'

function GithubMark() {
  return (
    <svg viewBox="0 0 16 16" className="size-4" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  )
}
const LIVE = portals.filter((p) => p.verified === 'http').length

export function Footer() {
  const { t, lang } = useApp()
  const mod = useModKey()
  const reduce = useReducedMotion()
  const ne = lang === 'ne'

  const shortcuts: Array<{ keys: string[]; label: string }> = [
    { keys: ['/', `${mod} K`], label: t('scSearch') },
    { keys: ['←', '↑', '→', '↓'], label: t('scMove') },
    { keys: ['B'], label: t('scBookmark') },
    { keys: ['C'], label: t('scCopy') },
    { keys: ['Esc'], label: t('scClose') },
  ]

  return (
    <footer data-night className="on-night relative overflow-hidden bg-night text-snow">
      <div aria-hidden="true">
        <div className="flex h-[6px]">
          <span className="flex-1 bg-crimson" />
          <span className="w-24 bg-[#e8dcc4]" />
          <span className="flex-1 bg-royal" />
        </div>
        <div className="mt-[3px] h-px bg-brass/70" />
        <div className="mx-auto mt-[3px] h-px max-w-7xl bg-brass/30" />
      </div>

      <div className="mx-auto max-w-7xl px-5 pb-10 pt-20 sm:px-8 md:pt-28">
        <p className="overflow-hidden whitespace-nowrap font-display text-[clamp(56px,14.4vw,210px)] leading-[0.85] tracking-[-0.045em]">
          <span className="sr-only">{WORD}</span>
          {WORD.split('').map((ch, i) => (
            <motion.span
              key={i}
              aria-hidden="true"
              className={`inline-block ${i >= 5 ? 'text-[#ff8a9c]' : ''}`}
              initial={reduce ? false : { y: '100%', opacity: 0 }}
              whileInView={{ y: '0%', opacity: 1 }}
              viewport={{ once: true, margin: '0px 0px -40px 0px' }}
              transition={{ type: 'spring', stiffness: 120, damping: 18, delay: i * 0.035 }}
            >
              {ch}
            </motion.span>
          ))}
        </p>
        <p className="mt-3 font-deva-display text-[clamp(20px,2.4vw,30px)] text-snow/60" lang="ne">
          नेपाल रजिस्ट्री
        </p>

        <div className="mt-16 grid gap-12 border-t border-snow/10 pt-12 md:grid-cols-[1.1fr_0.8fr_1.3fr]">
          <div>
            <h2 className="eyebrow font-mono text-[11.5px] uppercase tracking-[0.18em] text-[#d9bd85]">{t('footShortcuts')}</h2>
            <ul className="mt-5 space-y-3">
              {shortcuts.map((s) => (
                <li key={s.label} className="flex items-center justify-between gap-4 text-[14px] text-snow/75">
                  <span>{s.label}</span>
                  <span className="flex gap-1">
                    {s.keys.map((k) => (
                      <kbd key={k} className="inline-flex h-6 min-w-6 items-center justify-center rounded-md border border-snow/15 bg-snow/5 px-1.5 font-mono text-[11px] text-snow/85">
                        {k}
                      </kbd>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="eyebrow font-mono text-[11.5px] uppercase tracking-[0.18em] text-[#d9bd85]">{t('footExplore')}</h2>
            <ul className="mt-5 space-y-3 text-[15px]">
              {[
                ['#tasks', t('tasksTitle')],
                ['#registry', t('registryTitle')],
                ['#method', t('methodTitle')],
              ].map(([href, label]) => (
                <li key={href}>
                  <a href={href} className="text-snow/80 underline-offset-4 transition-colors hover:text-snow hover:underline">
                    {label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="https://github.com/netshcodes/nepaliregistry"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-snow/80 underline-offset-4 transition-colors hover:text-snow hover:underline"
                >
                  <GithubMark />
                  {t('footSource')}
                  <span className="sr-only"> ({t('newTab')})</span>
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="eyebrow font-mono text-[11.5px] uppercase tracking-[0.18em] text-[#d9bd85]">{t('footDisclaimerTitle')}</h2>
            <p className={`mt-5 text-[14.5px] leading-relaxed text-snow/75 ${ne ? '' : 'max-w-md'}`}>{t('footDisclaimer')}</p>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-snow/10 pt-6 text-[13px] text-snow/60 sm:flex-row sm:items-center sm:justify-between">
          <span className="flex items-center gap-3">
            <Mark className="h-5 w-auto" />
            <span>© 2026 NepalRegistry</span>
          </span>
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[12px]">
            <span className="flex items-center gap-2">
              <span className="pulse-dot" aria-hidden="true" />
              {num(LIVE, lang)} HTTPS · {num(portals.length - LIVE, lang)} DNS
            </span>
            <span>{t('footChecked')}</span>
          </span>
        </div>
      </div>
    </footer>
  )
}
