'use client'

import { Fragment, useEffect, useRef, useState, type CSSProperties } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, Search } from 'lucide-react'
import { portals } from '@/data/portals'
import { num } from '@/lib/i18n'
import { useApp } from '@/lib/store'
import { useModKey } from '@/lib/platform'

const EXAMPLES = ['passport', 'malpot', 'लोक सेवा', 'PAN', 'nagarikta', 'license', 'राहदानी', 'visa']
const LIVE = portals.filter((p) => p.verified === 'http').length

function Words({ text }: { text: string }) {
  return text.split(' ').map((w, i, all) => (
    <Fragment key={`${w}-${i}`}>
      <span className="word-mask">
        <span className="word" style={{ '--i': i } as CSSProperties}>
          {w}
        </span>
      </span>
      {i < all.length - 1 ? ' ' : ''}
    </Fragment>
  ))
}

export function Hero() {
  const { t, lang, openPalette, paletteOpen } = useApp()
  const mod = useModKey()
  const reduce = useReducedMotion()
  const panel = useRef<HTMLDivElement>(null)
  const [example, setExample] = useState(0)
  const ne = lang === 'ne'

  const { scrollYProgress } = useScroll({ target: panel, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [0, 90])
  const opacity = useTransform(scrollYProgress, [0, 0.75], [1, 0])

  useEffect(() => {
    if (reduce || paletteOpen) return
    const id = window.setInterval(() => {
      if (!document.hidden) setExample((i) => (i + 1) % EXAMPLES.length)
    }, 2600)
    return () => window.clearInterval(id)
  }, [reduce, paletteOpen])

  return (
    <section aria-labelledby="hero-title" className="px-[clamp(12px,2.2vw,32px)]">
      <div
        ref={panel}
        className="relative isolate flex min-h-[clamp(500px,70vh,660px)] overflow-hidden rounded-[clamp(28px,3vw,44px)] bg-[linear-gradient(180deg,var(--sky-1),var(--sky-2))]"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(48%_55%_at_14%_32%,rgb(200_16_46/0.11),transparent_72%),radial-gradient(52%_58%_at_88%_30%,rgb(0_56_147/0.14),transparent_72%)] dark:bg-[radial-gradient(48%_55%_at_14%_32%,rgb(224_48_76/0.14),transparent_72%),radial-gradient(52%_58%_at_88%_30%,rgb(64_120_255/0.16),transparent_72%)]"
        />
        <motion.div
          style={reduce ? undefined : { y, opacity }}
          className="flex flex-1 flex-col items-center justify-center gap-5 px-5 pb-16 pt-12 text-center will-change-transform sm:pb-20"
        >
          <h1
            id="hero-title"
            key={lang}
            className={
              ne
                ? 'font-deva-serif text-[clamp(48px,7.4vw,100px)] font-medium leading-[1.25] text-ink'
                : 'font-serif text-[clamp(56px,9vw,120px)] font-normal leading-none tracking-[-0.055em] text-ink'
            }
          >
            <Words text={t('heroTitle')} />
          </h1>
          <p className="fade-up max-w-[34ch] text-balance text-[clamp(18px,2vw,24px)] leading-snug tracking-[-0.01em] text-ink-2" style={{ '--i': 2 } as CSSProperties}>
            {t('heroSub')}
          </p>

          <button
            type="button"
            aria-label={`${t('searchLabel')} (${mod} K)`}
            aria-haspopup="dialog"
            onClick={() => openPalette()}
            onKeyDown={(e) => {
              if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey && e.key !== ' ' && e.key !== '/') {
                e.preventDefault()
                openPalette(e.key)
              }
            }}
            className="fade-up group mt-4 flex h-[68px] w-[min(680px,100%)] items-center gap-3 rounded-full border-[1.5px] border-[var(--input-border)] bg-card pl-6 pr-2.5 text-left text-ink-2 shadow-[var(--shadow-input)] transition-[border-color,box-shadow,transform] duration-300 ease-out-expo hover:border-ink hover:shadow-[0_20px_48px_-18px_rgb(0_32_90/0.45)] active:scale-[0.99]"
            style={{ '--i': 3 } as CSSProperties}
          >
            <Search className="size-[22px] shrink-0 text-ink-3" aria-hidden="true" />
            <span aria-hidden="true" className="flex min-w-0 flex-1 items-baseline gap-[0.35em] overflow-hidden whitespace-nowrap text-[17px]">
              {t('tryPrefix')}
              <span className="relative inline-flex h-[1.6em] items-center overflow-hidden">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={EXAMPLES[example]}
                    initial={{ y: '100%', opacity: 0 }}
                    animate={{ y: '0%', opacity: 1 }}
                    exit={{ y: '-100%', opacity: 0 }}
                    transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                    className="inline-block text-ink will-change-transform"
                  >
                    “{EXAMPLES[example]}”
                  </motion.span>
                </AnimatePresence>
              </span>
            </span>
            <span aria-hidden="true" className="hidden items-center gap-1.5 sm:flex">
              <span className="kbd">/</span>
              <span className="kbd">{mod} K</span>
            </span>
            <span
              aria-hidden="true"
              className="grid size-12 shrink-0 place-items-center rounded-full bg-primary text-primary-ink transition-transform duration-300 ease-out-expo group-hover:translate-x-0.5"
            >
              <ArrowRight className="size-5" />
            </span>
          </button>

          <div className="fade-up mt-2 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[15px] text-ink-2" style={{ '--i': 4 } as CSSProperties}>
            <span>
              <strong className="font-semibold text-ink">{num(portals.length, lang)}</strong> {t('statPortals')}
            </span>
            <span className="flex items-center gap-2">
              <span className="pulse-dot" aria-hidden="true" />
              <strong className="font-semibold text-ink">{num(LIVE, lang)}</strong> {t('statLive')}
            </span>
            <Link href="/registry" className="text-link inline-flex items-center gap-1.5">
              {t('browseAll')}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
