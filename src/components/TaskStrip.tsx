'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, BookOpenCheck, BriefcaseBusiness, CarFront, Landmark, Plane, ReceiptText, type LucideIcon } from 'lucide-react'
import { tasks, type Task, type TaskIcon } from '@/data/tasks'
import { hostOf, portalById } from '@/data/portals'
import { useApp } from '@/lib/store'

const ICONS: Record<TaskIcon, LucideIcon> = {
  passport: BookOpenCheck,
  receipt: ReceiptText,
  car: CarFront,
  briefcase: BriefcaseBusiness,
  map: Landmark,
  plane: Plane,
}

function TaskTile({ task, index }: { task: Task; index: number }) {
  const { t, lang } = useApp()
  const reduce = useReducedMotion()
  const portal = portalById.get(task.portalId)!
  const Icon = ICONS[task.icon]
  const ne = lang === 'ne'

  return (
    <motion.li
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -40px 0px' }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: (index % 3) * 0.05 }}
    >
      <a
        href={portal.url}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex h-full flex-col rounded-[24px] bg-panel p-6 transition-[background-color,transform] duration-300 ease-out-expo hover:-translate-y-1 hover:bg-tint-hover sm:p-7"
      >
        <div className="flex items-start justify-between">
          <span className="grid size-12 place-items-center rounded-[14px] bg-card text-primary shadow-[var(--shadow-card)] transition-transform duration-300 ease-out-expo group-hover:-rotate-6 group-hover:scale-105 dark:text-badge-ink">
            <Icon className="size-[22px]" strokeWidth={1.7} aria-hidden="true" />
          </span>
          <ArrowUpRight
            className="size-5 text-ink-3 transition-[transform,color] duration-300 ease-out-expo group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
            aria-hidden="true"
          />
        </div>
        <h3 className={`mt-8 text-ink ${ne ? 'font-deva-serif text-[24px] font-medium leading-snug' : 'font-serif text-[30px] leading-[1.05] tracking-[-0.035em]'}`}>
          {ne ? task.ne : task.en}
        </h3>
        <p lang={ne ? 'en' : 'ne'} className={`mt-1 text-ink-3 ${ne ? 'text-[15px]' : 'font-deva-serif text-[15px]'}`}>
          {ne ? task.en : task.ne}
        </p>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-2">{ne ? task.noteNe : task.noteEn}</p>
        <p className="mt-auto flex items-center gap-2 pt-5 font-mono text-[12.5px] text-ink-3">
          {portal.verified === 'http' && <span className="pulse-dot" aria-hidden="true" />}
          {hostOf(portal.url)}
          <span className="sr-only">({t('newTab')})</span>
        </p>
      </a>
    </motion.li>
  )
}

export function TaskStrip() {
  const { t } = useApp()
  return (
    <section id="tasks" aria-labelledby="tasks-title" className="mx-auto max-w-[1200px] px-5 pt-20 sm:px-8 md:pt-28">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <h2 id="tasks-title" className="font-serif text-[clamp(40px,5vw,64px)] leading-none tracking-[-0.045em] text-ink [html[lang=ne]_&]:font-deva-serif [html[lang=ne]_&]:font-medium [html[lang=ne]_&]:leading-tight [html[lang=ne]_&]:tracking-normal">
          {t('tasksTitle')}
        </h2>
        <p className="max-w-sm text-[16px] leading-relaxed text-ink-2">{t('tasksSub')}</p>
      </div>
      <ul role="list" className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tasks.map((task, i) => (
          <TaskTile key={task.id} task={task} index={i} />
        ))}
      </ul>
    </section>
  )
}
