'use client'

import { useRef, useSyncExternalStore, type CSSProperties } from 'react'
import dynamic from 'next/dynamic'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { Search } from 'lucide-react'
import { useApp } from '@/lib/store'
import { useModKey } from '@/lib/platform'
import { num } from '@/lib/i18n'
import { portals } from '@/data/portals'
import { Ridgeline } from './Ridgeline'
import { Seal } from './Seal'
import { SurveyCursor } from './SurveyCursor'

// Decorative and deterministic, so it renders in the browser instead of inflating the prerendered HTML.
const Contours = dynamic(() => import('./Contours').then((m) => m.Contours), { ssr: false })

const TRY = ['malpot', 'loksewa', 'nagarikta', 'passport', 'PAN']
const LIVE = portals.filter((p) => p.verified === 'http').length

const tick = (cb: () => void) => {
  const id = window.setInterval(cb, 10_000)
  return () => window.clearInterval(id)
}
/** Nepal Standard Time is UTC+05:45. */
const nepalTime = () => {
  const d = new Date(Date.now() + 345 * 60_000)
  return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`
}

export function Hero() {
  const { t, lang, openPalette } = useApp()
  const mod = useModKey()
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const clock = useSyncExternalStore(tick, nepalTime, () => '')
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '24%'])
  const farY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 90])
  const midY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 45])
  const contentY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -70])
  const contentOpacity = useTransform(scrollYProgress, [0, 0.7], [1, reduce ? 1 : 0.1])

  const ne = lang === 'ne'
  const ledger = [
    { label: t('statPortals'), value: num(portals.length, lang), live: false },
    { label: t('statLive'), value: num(LIVE, lang), live: true },
    { label: t('statProvinces'), value: num(7, lang), live: false },
  ]

  return (
    <section id="top" ref={ref} aria-labelledby="hero-title" className="on-night relative isolate overflow-hidden bg-night text-snow">
      <motion.div aria-hidden="true" className="absolute inset-0 -z-10 will-change-transform" style={{ y: bgY }}>
        <Contours />
        <div className="absolute inset-0 bg-[radial-gradient(55%_50%_at_78%_22%,rgb(28_63_148/0.5),transparent_70%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(40%_40%_at_6%_70%,rgb(200_16_46/0.18),transparent_70%)]" />
      </motion.div>
      <SurveyCursor area={ref} />

      <div aria-hidden="true" className="rail-draw absolute inset-y-0 left-5 z-10 hidden w-px bg-gradient-to-b from-transparent via-brass/50 to-transparent xl:block" />
      <div className="fade-up absolute bottom-[max(320px,25vw)] left-5 z-10 hidden -translate-x-1/2 xl:block" style={{ '--i': 6 } as CSSProperties}>
        <p className="eyebrow origin-center -rotate-90 whitespace-nowrap font-mono text-[10.5px] uppercase tracking-[0.3em] text-[#d9bd85]/80">{t('rail')}</p>
      </div>

      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative z-10 mx-auto flex min-h-[100svh] max-w-7xl flex-col px-5 pb-[250px] pt-28 sm:pb-[max(320px,25vw)] sm:px-8 md:pt-[7.5rem] xl:pl-14"
      >
        <div className="fade-up flex items-center justify-between gap-6 font-mono text-[11.5px] uppercase tracking-[0.2em] text-[#d9bd85]" style={{ '--i': 0 } as CSSProperties}>
          <p className="eyebrow flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-10 bg-brass" />
            {t('eyebrow')}
          </p>
          <p className="hidden items-center gap-3 tabular-nums sm:flex">
            <span className="text-snow/55">27.7172° N · 85.3240° E</span>
            <span aria-hidden="true" className="h-3 w-px bg-brass/50" />
            <span className="eyebrow">{t('kathmandu')}</span>
            <span className="min-w-[5ch] text-snow">{clock || '--:--'}</span>
            <span className="text-snow/55">NPT</span>
          </p>
        </div>

        <h1 id="hero-title" className="mt-9 md:mt-10">
          <span lang="ne" className="mask-line deva font-headline-ne text-[clamp(52px,9vw,150px)] font-medium leading-[1.16] tracking-normal">
            <span style={{ '--i': 0 } as CSSProperties}>राज्यका सबै ढोका,</span>
          </span>{' '}
          <span lang="en" className="mt-1 block font-display text-[clamp(40px,6vw,100px)] leading-[0.94] tracking-[-0.03em] md:pl-[18%]">
            <span className="mask-line">
              <span style={{ '--i': 1 } as CSSProperties}>
                <em className="text-[#ff8a9c]">Every door</em> of the state,
              </span>
            </span>{' '}
            <span className="mask-line md:pl-[14%]">
              <span style={{ '--i': 2 } as CSSProperties}>
                in one register<span className="text-crimson">.</span>
              </span>
            </span>
          </span>
        </h1>

        <div className="mt-10 grid items-end gap-10 lg:grid-cols-12">
          <div className="fade-up lg:col-span-7" style={{ '--i': 2 } as CSSProperties}>
            <p className="max-w-lg text-[16.5px] leading-relaxed text-snow/75">{t('heroSub')}</p>
            <button
              type="button"
              onClick={() => openPalette()}
              className="search-ring group mt-7 flex h-[60px] w-full max-w-xl items-center gap-4 rounded-[10px] pl-5 pr-2 text-left md:h-16"
            >
              <Search className="size-5 shrink-0 text-[#d9bd85] transition-transform duration-500 ease-out-expo group-hover:scale-110" aria-hidden="true" />
              <span className="flex-1 truncate text-[16px] text-snow/75">
                <span className="hidden sm:inline">{t('searchCta')}</span>
                <span className="sm:hidden">{t('searchCtaShort')}</span>
              </span>
              <kbd className="hidden rounded-[6px] border border-brass/40 px-2.5 py-1.5 font-mono text-[12px] text-[#e6cf9f] sm:inline" aria-hidden="true">
                {mod} K
              </kbd>
            </button>
            <p className="mt-4 flex flex-wrap items-center gap-x-1 gap-y-2 font-mono text-[12.5px] text-snow/55">
              <span className="eyebrow mr-2 uppercase tracking-[0.18em] text-[#d9bd85]/80">{t('try')}</span>
              {TRY.map((q, i) => (
                <span key={q} className="flex items-center">
                  {i > 0 && (
                    <span aria-hidden="true" className="px-1.5 text-snow/25">
                      /
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => openPalette(q)}
                    className="rounded-sm text-snow/85 underline decoration-snow/20 underline-offset-[5px] transition-colors hover:text-white hover:decoration-crimson"
                  >
                    {q}
                  </button>
                </span>
              ))}
            </p>
          </div>

          <div className="fade-up flex items-center gap-6 lg:col-span-5 lg:justify-end" style={{ '--i': 3 } as CSSProperties}>
            <Seal live={num(LIVE, lang)} total={num(portals.length, lang)} caption={t('sealCaption')} className="seal-stamp size-[104px] shrink-0 md:size-[150px]" />
            <dl className="w-full max-w-[250px] font-mono text-[12px] uppercase tracking-[0.12em]">
              {ledger.map((row) => (
                <div key={row.label} className="flex items-baseline gap-2 border-b border-snow/10 py-2 first:border-t">
                  <dt className={`text-snow/60 ${ne ? 'font-sans normal-case tracking-normal text-[13px]' : ''}`}>{row.label}</dt>
                  <span aria-hidden="true" className="flex-1 translate-y-[-3px] border-b border-dotted border-snow/20" />
                  <dd className="flex items-center gap-2 text-[15px] tabular-nums text-snow">
                    {row.live && <span className="pulse-dot" aria-hidden="true" />}
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </motion.div>

      <Ridgeline far={farY} mid={midY} />
    </section>
  )
}
