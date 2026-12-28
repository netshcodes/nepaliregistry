'use client'

import { memo, useEffect, useRef, useState, type PointerEvent } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Check, Copy, Heart } from 'lucide-react'
import { hostOf, portals, type Portal } from '@/data/portals'
import { num } from '@/lib/i18n'
import { useApp } from '@/lib/store'
import { SealMark } from './Seal'

const pop = { type: 'spring', stiffness: 520, damping: 15 } as const
const REG = new Map(portals.map((p, i) => [p.id, String(i + 1).padStart(3, '0')]))

export const PortalCard = memo(function PortalCard({ portal: p }: { portal: Portal }) {
  const { t, lang, bookmarks, toggleBookmark, copyUrl } = useApp()
  const reduce = useReducedMotion()
  const ref = useRef<HTMLLIElement>(null)
  const [copied, setCopied] = useState(false)
  const marked = bookmarks.has(p.id)
  const ne = lang === 'ne'
  const host = hostOf(p.url)
  const live = p.verified === 'http'
  const reg = REG.get(p.id) ?? ''

  useEffect(() => {
    if (!copied) return
    const id = window.setTimeout(() => setCopied(false), 1600)
    return () => window.clearTimeout(id)
  }, [copied])

  const onMove = (e: PointerEvent<HTMLLIElement>) => {
    const el = ref.current
    if (!el || e.pointerType === 'touch') return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${e.clientX - r.left}px`)
    el.style.setProperty('--my', `${e.clientY - r.top}px`)
    el.style.setProperty('--spot', '1')
  }

  const copy = async () => {
    if (await copyUrl(p)) setCopied(true)
  }

  return (
    <motion.li
      ref={ref}
      layout={reduce ? false : 'position'}
      initial={reduce ? false : { opacity: 0, scale: 0.96, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={reduce ? undefined : { opacity: 0, scale: 0.96, transition: { duration: 0.16 } }}
      whileHover={reduce ? undefined : { y: -4 }}
      transition={{ type: 'spring', stiffness: 360, damping: 32, mass: 0.8 }}
      onPointerMove={onMove}
      onPointerLeave={() => ref.current?.style.setProperty('--spot', '0')}
      data-portal={p.id}
      className="spotlight group relative flex flex-col rounded-[6px] border border-line bg-card shadow-[var(--shadow-card)] transition-shadow duration-500 hover:shadow-[var(--shadow-lift)]"
    >
      <span
        aria-hidden="true"
        className={`absolute inset-y-3 left-0 z-10 w-[3px] origin-top rounded-r-[2px] bg-crimson transition-transform duration-500 ease-out-expo ${marked ? 'scale-y-100' : 'scale-y-0 group-hover:scale-y-100'}`}
      />

      <div className="relative z-20 flex items-center justify-between gap-3 px-5 pb-2.5 pt-3.5 sm:px-6">
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-3">
          {ne ? 'दर्ता नं.' : 'Reg. Nº'} <span className="text-ink-2">{num(Number(reg), lang).padStart(3, ne ? '०' : '0')}</span>
        </span>
        <div className="-mr-2 flex items-center">
          <button
            type="button"
            onClick={copy}
            className="relative grid size-9 place-items-center rounded-[6px] text-ink-3 transition-colors hover:bg-tint hover:text-ink"
            aria-label={`${t('copy')}: ${host}`}
            data-action="copy"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              {copied ? (
                <motion.span key="ok" initial={{ scale: 0.3, opacity: 0, rotate: -30 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} exit={{ scale: 0.3, opacity: 0 }} transition={pop} className="grid place-items-center text-emerald-ink">
                  <Check className="size-[17px]" strokeWidth={2.4} aria-hidden="true" />
                </motion.span>
              ) : (
                <motion.span key="copy" initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.3, opacity: 0 }} transition={pop} className="grid place-items-center">
                  <Copy className="size-[16px]" aria-hidden="true" />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
          <motion.button
            type="button"
            onClick={() => toggleBookmark(p)}
            whileTap={reduce ? undefined : { scale: 0.85 }}
            className={`grid size-9 place-items-center rounded-[6px] transition-colors hover:bg-tint ${marked ? 'text-crimson-ink' : 'text-ink-3 hover:text-ink'}`}
            aria-label={`${marked ? t('unbookmark') : t('bookmark')}: ${p.nameEn}`}
            aria-pressed={marked}
            data-action="bookmark"
          >
            <motion.span
              key={marked ? 'on' : 'off'}
              initial={reduce || !marked ? false : { scale: 0.4 }}
              animate={{ scale: marked && !reduce ? [0.4, 1.35, 1] : 1 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="grid place-items-center"
            >
              <Heart className="size-[17px]" fill={marked ? 'currentColor' : 'none'} aria-hidden="true" />
            </motion.span>
          </motion.button>
        </div>
      </div>

      <div aria-hidden="true" className="mx-5 h-[4px] border-y border-line sm:mx-6" />

      <div className="flex flex-1 flex-col px-5 pb-4 pt-4 sm:px-6">
        {live ? (
          <span className="relative z-20 inline-flex w-fit items-center gap-2 text-[12px] font-semibold text-brass-ink" title={t('verifiedHint')}>
            <SealMark className="size-[18px]" />
            {t('verified')}
            <span className="pulse-dot" aria-hidden="true" />
          </span>
        ) : (
          <span className="relative z-20 inline-flex w-fit items-center gap-2 text-[12px] font-medium text-ink-3" title={t('dnsHint')}>
            <span aria-hidden="true" className="size-[15px] rounded-full border border-dashed border-ink-3/70" />
            {t('dnsListed')}
          </span>
        )}

        <a
          href={p.url}
          target="_blank"
          rel="noopener noreferrer"
          className="card-link relative z-10 mt-3 block rounded-[4px] outline-offset-4 after:absolute after:inset-0 after:content-['']"
        >
          <span className={`block text-ink ${ne ? 'font-deva-display text-[21px] font-medium leading-snug' : 'font-display text-[25px] leading-[1.08] tracking-[-0.01em]'}`}>
            {ne ? p.nameNe : p.nameEn}
          </span>
          <span className="sr-only"> ({t('newTab')})</span>
        </a>
        <p lang={ne ? 'en' : 'ne'} className={`relative mt-1 text-ink-3 ${ne ? 'text-[14px]' : 'font-deva-display text-[14.5px]'}`}>
          {ne ? p.nameEn : p.nameNe}
        </p>
        <p className="relative mt-3 text-[14px] leading-relaxed text-ink-2">{ne ? p.descNe : p.descEn}</p>

        <div className="relative mt-auto flex items-end gap-2 pt-6">
          <span className="truncate font-mono text-[12.5px] text-royal">{host}</span>
          <span aria-hidden="true" className="mb-[5px] min-w-6 flex-1 border-b border-dotted border-ink-3/50" />
          <ArrowUpRight className="size-[18px] shrink-0 text-ink-3 transition-[color,transform] duration-300 ease-out-expo group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-crimson" aria-hidden="true" />
        </div>
      </div>
    </motion.li>
  )
})
