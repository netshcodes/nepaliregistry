'use client'

import { useSyncExternalStore } from 'react'

const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)

/** "⌘" on Apple devices, "Ctrl" elsewhere; "Ctrl" during prerender so hydration matches. */
export function useModKey() {
  return useSyncExternalStore(
    () => () => {},
    () => (isMac() ? '⌘' : 'Ctrl'),
    () => 'Ctrl',
  )
}
