import { useEffect, useState } from 'react'
import type { Predict } from './fusion'

let loaded: Predict | null = null
let pending: Promise<Predict | null> | null = null

/** Downloads the classifier once. A failed download leaves search on keywords and may be retried. */
function loadClassifier(): Promise<Predict | null> {
  pending ??= import('./classifier').then(
    ({ scorer }) => (loaded = scorer.predict),
    () => {
      pending = null
      return null
    },
  )
  return pending
}

/** The office classifier, loaded the first time `active` is true. Null until it arrives. */
export function useClassifier(active: boolean): Predict | null {
  const [predict, setPredict] = useState<Predict | null>(() => loaded)
  useEffect(() => {
    if (!active || predict) return
    let live = true
    loadClassifier().then((p) => {
      if (live && p) setPredict(() => p)
    })
    return () => {
      live = false
    }
  }, [active, predict])
  return predict
}
