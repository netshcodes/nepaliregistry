'use client'

import { useRef, type CSSProperties } from 'react'
import dynamic from 'next/dynamic'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { Search } from 'lucide-react'
import { useApp } from '@/lib/store'
import { useModKey } from '@/lib/platform'
import { num } from '@/lib/i18n'
import { portals } from '@/data/portals'

// Decorative and deterministic, so it renders in the browser instead of inflating the prerendered HTML.
const Contours = dynamic(() => import('./Contours').then((m) => m.Contours), { ssr: false })

const POPULAR = ['malpot', 'loksewa', 'nagarikta', 'passport', 'PAN']
const LIVE = portals.filter((p) => p.verified === 'http').length

export function Hero() {
  const { t, lang, openPalette } = useApp()
  const mod = useModKey()
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '22%'])
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 1.08])
  const contentY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -60])
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, reduce ? 1 : 0.15])

  const ne = lang === 'ne'
  const stats = [
    { n: num(portals.length, lang), label: t('statPortals'), live: false },
    { n: num(LIVE, lang), label: t('statLive'), live: true },
    { n: num(7, lang), label: t('statProvinces'), live: false },
  ]

  return (
    <section id="top" ref={ref} aria-labelledby="hero-title" className="on-night relative isolate overflow-hidden bg-night text-snow">
      <motion.div aria-hidden="true" className="absolute inset-0 -z-10 will-change-transform" style={{ y: bgY, scale: bgScale }}>
        <Contours />
        <div className="absolute inset-0 bg-[radial-gradient(60%_55%_at_82%_18%,rgb(28_63_148/0.55),transparent_70%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(45%_45%_at_10%_95%,rgb(200_16_46/0.22),transparent_70%)]" />
      </motion.div>
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-b from-transparent to-night" />

      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-center px-5 pb-20 pt-32 sm:px-8 md:min-h-[860px] md:pb-24 md:pt-40"
      >
        <p
          className={`fade-up flex items-center gap-3 font-semibold text-[#d9bd85] ${ne ? 'text-[14px]' : 'text-[12px] uppercase tracking-[0.22em]'}`}
          style={{ '--i': 0 } as CSSProperties}
        >
          <span aria-hidden="true" className="h-px w-10 bg-brass" />
          {t('eyebrow')}
        </p>

        <h1
          id="hero-title"
          className={
            ne
              ? 'mt-7 font-deva-display text-[clamp(44px,7.4vw,112px)] font-medium leading-[1.12] tracking-normal'
              : 'mt-7 font-display text-[clamp(58px,10vw,160px)] leading-[0.9] tracking-[-0.035em]'
          }
        >
          <span className="mask-line">
            <span style={{ '--i': 0 } as CSSProperties}>{t('heroLine1')}</span>
          </span>{' '}
          <span className="mask-line">
            <span style={{ '--i': 1 } as CSSProperties}>
              {ne ? (
                t('heroLine2')
              ) : (
                <>
                  of the <em className="text-[#ff8a9c]">Nepali</em> state.
                </>
              )}
            </span>
          </span>
        </h1>

        <p
          className={`fade-up mt-6 text-snow/70 ${ne ? 'font-display text-[clamp(22px,2.6vw,34px)] italic' : 'font-deva-display text-[clamp(20px,2.4vw,32px)]'}`}
          lang={ne ? 'en' : 'ne'}
          style={{ '--i': 1 } as CSSProperties}
        >
          {t('heroEcho')}
        </p>

        <p className="fade-up mt-5 max-w-xl text-[17px] leading-relaxed text-snow/75" style={{ '--i': 2 } as CSSProperties}>
          {t('heroSub')}
        </p>

        <div className="fade-up mt-10 w-full max-w-2xl" style={{ '--i': 3 } as CSSProperties}>
          <button
            type="button"
            onClick={() => openPalette()}
            className="search-ring group flex h-16 w-full items-center gap-4 rounded-full pl-6 pr-2.5 text-left md:h-[72px]"
          >
            <Search className="size-5 shrink-0 text-snow/70 transition-transform duration-500 ease-out-expo group-hover:scale-110" aria-hidden="true" />
            <span className="flex-1 truncate text-[16px] text-snow/70 md:text-[17px]">
              <span className="hidden sm:inline">{t('searchCta')}</span>
              <span className="sm:hidden">{t('searchCtaShort')}</span>
            </span>
            <span className="flex items-center gap-1.5 rounded-full border border-brass/40 bg-snow/5 px-3 py-2 font-mono text-[12px] text-[#e6cf9f]" aria-hidden="true">
              {mod} K
            </span>
          </button>

          <div className="mt-5 flex flex-wrap items-center gap-2 text-[13px]">
            <span className="mr-1 text-snow/60">{t('popular')}</span>
            {POPULAR.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => openPalette(q)}
                className="rounded-full border border-snow/15 bg-snow/[0.04] px-3 py-1.5 font-mono text-[12.5px] text-snow/80 transition-[background-color,border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-snow/35 hover:bg-snow/10"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        <dl className="fade-up mt-14 grid grid-cols-3 gap-4 border-t sm:flex sm:flex-wrap sm:gap-x-10 sm:gap-y-4 border-snow/10 pt-6" style={{ '--i': 4 } as CSSProperties}>
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-2.5">
              <dt className="order-2 text-[13px] text-snow/60">{s.label}</dt>
              <dd className="order-1 flex items-center gap-2.5 font-mono text-[22px] font-medium tabular-nums text-snow">
                {s.live && <span className="pulse-dot" aria-hidden="true" />}
                {s.n}
              </dd>
            </div>
          ))}
        </dl>
      </motion.div>
    </section>
  )
}
