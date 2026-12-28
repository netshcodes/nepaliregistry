import { useEffect } from 'react'
import { useApp } from '../state'

const isTypingTarget = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))

export function useGlobalShortcuts() {
  const { paletteOpen, setPaletteOpen } = useApp()
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector('.submit-layer')) return
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen(!paletteOpen)
      } else if (e.key === '/' && !paletteOpen && !isTypingTarget(e.target)) {
        e.preventDefault()
        setPaletteOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [paletteOpen, setPaletteOpen])
}
