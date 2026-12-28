'use client'

import { useRef, useState } from 'react'
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from 'framer-motion'
import { Languages, RadioTower, ShieldCheck } from 'lucide-react'
import { portals } from '@/data/portals'
import { num } from '@/lib/i18n'
import { useApp } from '@/lib/store'
import { RidgeEdge } from './Ridgeline'

const LIVE = portals.filter((p) => p.verified === 'http').length

export function Method() {
  const { t, lang } = useApp()
  const reduce = useReducedMotion()
  const ne = lang === 'ne'
  const list = useRef<HTMLOListElement>(null)
  const [active, setActive] = useState(0)
  const { scrollYProgress } = useScroll({ target: list, offset: ['start 65%', 'end 55%'] })
  const fill = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 })
  useMotionValueEvent(scrollYProgress, 'change', (v) => setActive(Math.min(2, Math.max(0, Math.floor(v * 3)))))

  const total = num(portals.length, lang)
  const items = [
    { icon: ShieldCheck, title: t('method1Title'), body: t('method1Body'), stat: total, of: total, label: 'DNS' },
    { icon: RadioTower, title: t('method2Title'), body: t('method2Body'), stat: num(LIVE, lang), of: total, label: 'HTTPS' },
    { icon: Languages, title: t('method3Title'), body: t('method3Body'), stat: num(3, lang), of: '', label: ne ? 'लिपि' : 'scripts' },
  ]

  return (
    <section id="method" aria-labelledby="method-title" className="relative scroll-mt-0">
      <RidgeEdge className="block h-[90px] w-full md:h-[150px]" />
      <div data-night className="on-night -mt-px bg-night text-snow">
        <div className="mx-auto grid max-w-7xl gap-14 px-5 pb-28 pt-16 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20 lg:pt-24">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow flex items-center gap-3 font-mono text-[12px] uppercase tracking-[0.18em] text-[#d9bd85]">
              <span aria-hidden="true">03</span>
              <span aria-hidden="true" className="h-px w-8 bg-brass" />
              {t('methodEyebrow')}
            </p>
            <h2
              id="method-title"
              className={ne ? 'mt-5 font-deva-display text-[clamp(38px,4.4vw,60px)] font-medium leading-snug' : 'mt-5 font-display text-[clamp(46px,5.6vw,88px)] leading-[0.95] tracking-[-0.03em]'}
            >
              {t('methodTitle')}
            </h2>
            <div className="mt-10 hidden items-center gap-5 lg:flex" aria-hidden="true">
              <span className="relative h-28 w-px overflow-hidden bg-snow/15">
                <motion.span className="absolute inset-0 origin-top bg-brass" style={{ scaleY: reduce ? 1 : fill }} />
              </span>
              <span className="font-mono text-[13px] tracking-[0.2em] text-snow/60">
                <span className="text-[40px] tracking-normal text-snow">{String(active + 1).padStart(2, '0')}</span> / 03
              </span>
            </div>
          </div>

          <ol ref={list} className="relative">
            {items.map((item) => (
              <motion.li
                key={item.label}
                initial={reduce ? false : { opacity: 0.25, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ amount: 0.5 }}
                transition={{ type: 'spring', stiffness: 110, damping: 22 }}
                className="flex min-h-[46vh] flex-col justify-center border-t border-snow/10 py-12 first:border-t-0 first:pt-0 lg:min-h-[62vh]"
              >
                <p className="flex items-baseline gap-3 font-display leading-none">
                  <span className="text-[clamp(84px,11vw,168px)] tracking-[-0.04em] text-snow">{item.stat}</span>
                  {item.of && <span className="text-[clamp(32px,3.6vw,56px)] text-snow/35">/ {item.of}</span>}
                  <span className="ml-2 font-mono text-[12px] uppercase tracking-[0.2em] text-[#d9bd85]">{item.label}</span>
                </p>
                <h3 className="mt-6 flex items-center gap-3 text-[20px] font-semibold text-snow">
                  <item.icon className="size-5 text-[#ff8a9c]" strokeWidth={1.8} aria-hidden="true" />
                  {item.title}
                </h3>
                <p className="mt-3 max-w-xl text-[16px] leading-relaxed text-snow/70">{item.body}</p>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
