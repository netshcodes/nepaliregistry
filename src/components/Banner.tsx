import { useState } from 'react'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { useApp } from '../state'
import { Icon } from './Icons'
import { EASE_OUT } from '../lib/motion'

export function Banner() {
  const { t } = useApp()
  const [open, setOpen] = useState(false)
  return (
    <div className="banner">
      <button type="button" className="banner-btn" aria-expanded={open} aria-controls="banner-more" onClick={() => setOpen((o) => !o)}>
        {t('banner')}
        <Icon name="info" size={14} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <m.p
            id="banner-more"
            className="banner-more"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: EASE_OUT }}
          >
            <span>{t('bannerMore')}</span>
          </m.p>
        )}
      </AnimatePresence>
    </div>
  )
}
