'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { Languages, RadioTower, ShieldCheck } from 'lucide-react'
import { portals } from '@/data/portals'
import { num } from '@/lib/i18n'
import { useApp } from '@/lib/store'

const LIVE = portals.filter((p) => p.verified === 'http').length

export function Method() {
  const { t, lang } = useApp()
  const reduce = useReducedMotion()
  const ne = lang === 'ne'
  const items = [
    { icon: ShieldCheck, title: t('method1Title'), body: t('method1Body'), stat: `${num(portals.length, lang)} / ${num(portals.length, lang)}`, label: 'DNS' },
    { icon: RadioTower, title: t('method2Title'), body: t('method2Body'), stat: `${num(LIVE, lang)} / ${num(portals.length, lang)}`, label: 'HTTPS' },
    { icon: Languages, title: t('method3Title'), body: t('method3Body'), stat: '3', label: ne ? 'लिपि' : 'scripts' },
  ]

  return (
    <section id="method" aria-labelledby="method-title" className="border-t border-line bg-card/60">
      <div className="mx-auto max-w-7xl scroll-mt-24 px-5 py-24 sm:px-8 md:py-28">
        <div className="grid gap-12 lg:grid-cols-[1fr_2fr]">
          <div>
            <p className="eyebrow flex items-center gap-3 font-mono text-[12px] uppercase tracking-[0.18em] text-brass-ink">
              <span aria-hidden="true">03</span>
              <span aria-hidden="true" className="h-px w-8 bg-brass" />
              {t('methodEyebrow')}
            </p>
            <h2
              id="method-title"
              className={ne ? 'mt-4 font-deva-display text-[clamp(34px,4vw,52px)] font-medium' : 'mt-4 font-display text-[clamp(40px,5vw,72px)] leading-[0.98] tracking-[-0.03em]'}
            >
              {t('methodTitle')}
            </h2>
          </div>
          <ol className="grid gap-px overflow-hidden rounded-[26px] border border-line bg-line md:grid-cols-3">
            {items.map((item, i) => (
              <motion.li
                key={item.label}
                initial={reduce ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '0px 0px -60px 0px' }}
                transition={{ type: 'spring', stiffness: 140, damping: 22, delay: i * 0.08 }}
                className="flex flex-col bg-card p-7"
              >
                <item.icon className="size-6 text-crimson-ink" strokeWidth={1.6} aria-hidden="true" />
                <h3 className="mt-6 text-[17px] font-semibold text-ink">{item.title}</h3>
                <p className="mt-3 text-[14.5px] leading-relaxed text-ink-2">{item.body}</p>
                <p className="mt-auto flex items-baseline gap-2 pt-8 font-mono">
                  <span className="text-[22px] text-ink">{item.stat}</span>
                  <span className="eyebrow text-[11px] uppercase tracking-[0.14em] text-ink-3">{item.label}</span>
                </p>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
