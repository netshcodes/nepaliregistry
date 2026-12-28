import { useEffect, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useApp } from '../state'
import { useModKey } from '../lib/platform'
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

/** america.gov keeps an "Ask anything" bar docked at the bottom once the hero scrolls away. */
export function FloatingSearch() {
  const { t, setPaletteOpen, paletteOpen } = useApp()
  const modKey = useModKey()
  const [show, setShow] = useState(false)

  useEffect(() => {
    const st = ScrollTrigger.create({
      trigger: '.hero-panel',
      start: 'bottom 20%',
      onEnter: () => setShow(true),
      onLeaveBack: () => setShow(false),
    })
    return () => st.kill()
  }, [])

  return (
    <AnimatePresence>
      {show && !paletteOpen && (
        <m.button
          type="button"
          className="float-search"
          aria-keyshortcuts={modKey === '⌘' ? 'Meta+K' : 'Control+K'}
          initial={{ opacity: 0, y: 24, x: '-50%', scale: 0.96 }}
          animate={{ opacity: 1, y: 0, x: '-50%', scale: 1 }}
          exit={{ opacity: 0, y: 24, x: '-50%', scale: 0.96, transition: { duration: 0.18 } }}
          transition={spring.panel}
          whileTap={{ scale: 0.98 }}
          onClick={() => setPaletteOpen(true)}
        >
          <Icon name="search" size={18} />
          <span className="float-text">{t('askAnything')}</span>
          <kbd aria-hidden="true">{modKey} K</kbd>
        </m.button>
      )}
    </AnimatePresence>
  )
}
