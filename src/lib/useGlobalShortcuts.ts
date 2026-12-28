'use client'

import { useEffect } from 'react'
import { useApp } from './store'

const isTyping = (el: Element | null) =>
  el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || (el instanceof HTMLElement && el.isContentEditable)

/** "/" and ⌘K / Ctrl+K open the command palette from anywhere on the page. */
export function useGlobalShortcuts() {
  const { paletteOpen, openPalette, closePalette } = useApp()
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (paletteOpen) closePalette()
        else openPalette()
        return
      }
      if (e.key === '/' && !paletteOpen && !isTyping(document.activeElement)) {
        e.preventDefault()
        openPalette()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [paletteOpen, openPalette, closePalette])
}
