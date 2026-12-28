import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { useApp } from '../state'
import { Icon } from './Icons'
import { spring } from '../lib/motion'

export function Toasts() {
  const { toasts, dismissToast } = useApp()
  return (
    <div className="toasts" role="status" aria-live="polite" aria-relevant="additions">
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <m.div
            key={toast.id}
            layout
            className={`toast toast-${toast.tone}`}
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, transition: { duration: 0.18 } }}
            transition={spring.panel}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={{ left: 0, right: 0.6 }}
            onDragEnd={(_, info) => info.offset.x > 60 && dismissToast(toast.id)}
          >
            <span className="toast-icon" aria-hidden="true">
              <Icon name={toast.tone === 'ok' ? 'check' : 'info'} size={16} />
            </span>
            <span className="toast-text">
              <strong>{toast.message}</strong>
              {toast.detail && <span>{toast.detail}</span>}
            </span>
          </m.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
