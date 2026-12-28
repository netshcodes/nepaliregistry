import { useEffect, useState } from 'react'
import type { Classifier } from './fusion'

let loaded: Classifier | null = null
let pending: Promise<Classifier | null> | null = null

/** Downloads the classifier once. A failed download leaves search on keywords and may be retried. */
function loadClassifier(): Promise<Classifier | null> {
  pending ??= import('./classifier').then(
    ({ classifier }) => (loaded = classifier),
    () => {
      pending = null
      return null
    },
  )
  return pending
}

/** The office classifier, loaded the first time `active` is true. Null until it arrives. */
export function useClassifier(active: boolean): Classifier | null {
  const [classifier, setClassifier] = useState<Classifier | null>(() => loaded)
  useEffect(() => {
    if (!active || classifier) return
    let live = true
    loadClassifier().then((p) => {
      if (live && p) setClassifier(p)
    })
    return () => {
      live = false
    }
  }, [active, classifier])
  return classifier
}
