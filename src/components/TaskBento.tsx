'use client'

import { motion, useReducedMotion, type Variants } from 'framer-motion'
import { ArrowUpRight, BookOpenCheck, BriefcaseBusiness, CarFront, Landmark, Plane, ReceiptText, type LucideIcon } from 'lucide-react'
import { tasks, type Task, type TaskIcon } from '@/data/tasks'
import { hostOf, portalById } from '@/data/portals'
import { useApp } from '@/lib/store'
import { SectionNumeral } from './SectionNumeral'

const ICONS: Record<TaskIcon, LucideIcon> = {
  passport: BookOpenCheck,
  receipt: ReceiptText,
  car: CarFront,
  briefcase: BriefcaseBusiness,
  map: Landmark,
  plane: Plane,
}

const LAYOUT: Record<string, string> = {
  passport: 'md:col-span-2 md:row-span-2',
  pan: 'md:col-span-1',
  license: 'md:col-span-1',
  loksewa: 'md:col-span-2',
  land: 'md:col-span-2',
  visa: 'md:col-span-2',
}

const icon: Variants = {
  rest: { rotate: 0, scale: 1, y: 0 },
  hover: { rotate: -8, scale: 1.12, y: -2, transition: { type: 'spring', stiffness: 380, damping: 14 } },
}
const arrow: Variants = {
  rest: { x: 0, y: 0 },
  hover: { x: 4, y: -4, transition: { type: 'spring', stiffness: 420, damping: 18 } },
}
const card: Variants = {
  rest: { y: 0 },
  hover: { y: -4, transition: { type: 'spring', stiffness: 320, damping: 24 } },
}

function TaskCard({ task, index }: { task: Task; index: number }) {
  const { t, lang } = useApp()
  const reduce = useReducedMotion()
  const portal = portalById.get(task.portalId)!
  const Icon = ICONS[task.icon]
  const feature = task.id === 'passport'
  const ne = lang === 'ne'

  return (
    <motion.li
      className={LAYOUT[task.id]}
      initial={reduce ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -60px 0px' }}
      transition={{ type: 'spring', stiffness: 140, damping: 22, delay: (index % 4) * 0.06 }}
    >
      <motion.a
        href={portal.url}
        target="_blank"
        rel="noopener noreferrer"
        initial="rest"
        animate="rest"
        whileHover={reduce ? undefined : 'hover'}
        whileFocus={reduce ? undefined : 'hover'}
        variants={card}
        className={`group relative flex h-full flex-col overflow-hidden rounded-[6px] border p-6 transition-shadow duration-500 hover:shadow-[var(--shadow-lift)] sm:p-7 ${
          feature ? 'on-night min-h-[260px] border-night bg-night text-snow md:min-h-[420px]' : 'min-h-[188px] border-line bg-card shadow-[var(--shadow-card)]'
        }`}
      >
        {feature && (
          <svg aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 size-[520px] opacity-[0.12]" viewBox="0 0 200 200">
            {Array.from({ length: 9 }, (_, k) => (
              <ellipse key={k} cx="120" cy="80" rx={14 + k * 11} ry={10 + k * 8.5} fill="none" stroke="#f4f1ea" strokeWidth="0.5" transform={`rotate(${-18 + k * 2} 120 80)`} />
            ))}
          </svg>
        )}
        <div className="relative flex items-start justify-between gap-4">
          <span className={`absolute left-16 top-1 font-mono text-[11px] tracking-[0.18em] ${feature ? 'text-[#d9bd85]' : 'text-ink-3'}`} aria-hidden="true">
            {String(index + 1).padStart(2, '0')} / {String(tasks.length).padStart(2, '0')}
          </span>
          <motion.span
            variants={icon}
            className={`grid size-12 place-items-center rounded-[6px] ${feature ? 'bg-snow/10 text-[#ffb3c0]' : 'bg-tint text-royal'}`}
          >
            <Icon className="size-[22px]" strokeWidth={1.6} aria-hidden="true" />
          </motion.span>
          <span
            className={`grid size-10 place-items-center rounded-[6px] border transition-colors duration-300 ${
              feature ? 'border-snow/20 group-hover:border-snow/50' : 'border-line group-hover:border-crimson group-hover:bg-crimson group-hover:text-white'
            }`}
          >
            <motion.span variants={arrow} className="grid place-items-center">
              <ArrowUpRight className="size-[18px]" aria-hidden="true" />
            </motion.span>
          </span>
        </div>

        <div className="relative mt-auto pt-6 md:pt-10">
          <h3
            className={
              ne
                ? `font-deva-display font-medium leading-snug ${feature ? 'text-[40px] md:text-[48px]' : 'text-[26px]'}`
                : `font-display leading-[0.98] tracking-[-0.02em] ${feature ? 'text-[48px] md:text-[64px]' : 'text-[32px]'}`
            }
          >
            {ne ? task.ne : task.en}
          </h3>
          <p
            lang={ne ? 'en' : 'ne'}
            className={`mt-1 ${ne ? 'font-display text-[19px] italic' : 'font-deva-display text-[16px]'} ${feature ? 'text-snow/60' : 'text-ink-3'}`}
          >
            {ne ? task.en : task.ne}
          </p>
          <p className={`mt-4 max-w-sm text-[14.5px] leading-relaxed ${feature ? 'text-snow/75' : 'text-ink-2'}`}>{ne ? task.noteNe : task.noteEn}</p>
          <p className={`mt-4 flex items-center gap-2 font-mono text-[12px] ${feature ? 'text-snow/60' : 'text-ink-3'}`}>
            {portal.verified === 'http' && <span className="pulse-dot" aria-hidden="true" />}
            {hostOf(portal.url)}
            <span className="sr-only">({t('newTab')})</span>
          </p>
        </div>
      </motion.a>
    </motion.li>
  )
}

export function TaskBento() {
  const { t, lang } = useApp()
  const ne = lang === 'ne'
  return (
    <section id="tasks" aria-labelledby="tasks-title" className="relative mx-auto max-w-7xl px-5 pb-8 pt-24 sm:px-8 md:pt-32">
      <SectionNumeral n={1} />
      <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow flex items-center gap-3 font-mono text-[12px] uppercase tracking-[0.18em] text-brass-ink">
            <span aria-hidden="true">01</span>
            <span aria-hidden="true" className="h-px w-8 bg-brass" />
            {ne ? 'सेवा' : 'Services'}
          </p>
          <h2
            id="tasks-title"
            className={ne ? 'mt-4 font-deva-display text-[clamp(36px,4.6vw,60px)] font-medium' : 'mt-4 font-display text-[clamp(44px,6vw,84px)] leading-[0.95] tracking-[-0.03em]'}
          >
            {t('tasksTitle')}
          </h2>
          <p lang={ne ? 'en' : 'ne'} className={`mt-2 text-ink-3 ${ne ? 'font-display text-[clamp(22px,2.4vw,32px)] italic' : 'font-deva-display text-[clamp(20px,2.2vw,28px)]'}`}>
            {ne ? 'I need to…' : 'मलाई … गर्नु छ'}
          </p>
        </div>
        <p className="max-w-sm text-[16px] leading-relaxed text-ink-2">{t('tasksSub')}</p>
      </div>
      <ul role="list" className="mt-12 grid gap-4 md:auto-rows-[minmax(188px,auto)] md:grid-cols-4">
        {tasks.map((task, i) => (
          <TaskCard key={task.id} task={task} index={i} />
        ))}
      </ul>
    </section>
  )
}
