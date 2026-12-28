import { useSyncExternalStore } from 'react'

const noop = () => () => {}
const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform)

/** Platform modifier label; renders "Ctrl" on the server so hydration matches, then corrects on Macs. */
export function useModKey() {
  return useSyncExternalStore(noop, () => (isMac() ? '⌘' : 'Ctrl'), () => 'Ctrl')
}
