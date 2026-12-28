'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Check, Info } from 'lucide-react'
import { useApp } from '@/lib/store'

export function Toasts() {
  const { toasts, dismissToast } = useApp()
  const reduce = useReducedMotion()
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex flex-col items-center gap-2 px-4">
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            layout={!reduce}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96, transition: { duration: 0.18 } }}
            transition={{ type: 'spring', stiffness: 460, damping: 30 }}
            drag={reduce ? false : 'x'}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.6}
            onDragEnd={(_, info) => Math.abs(info.offset.x) > 90 && dismissToast(toast.id)}
            className="pointer-events-auto flex max-w-[min(92vw,440px)] cursor-grab items-center gap-3 rounded-[8px] border border-white/10 bg-night py-2.5 pl-2.5 pr-5 text-snow shadow-[0_20px_50px_-20px_rgb(6_10_24/0.7)] active:cursor-grabbing"
          >
            <span className={`grid size-7 shrink-0 place-items-center rounded-full ${toast.tone === 'ok' ? 'bg-emerald/20 text-[#4ade9f]' : 'bg-snow/10 text-snow/80'}`}>
              {toast.tone === 'ok' ? <Check className="size-4" strokeWidth={2.6} aria-hidden="true" /> : <Info className="size-4" aria-hidden="true" />}
            </span>
            <span className="min-w-0 text-[14px]">
              <span className="font-semibold">{toast.message}</span>
              {toast.detail && <span className="ml-2 truncate font-mono text-[12px] text-snow/65">{toast.detail}</span>}
            </span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
