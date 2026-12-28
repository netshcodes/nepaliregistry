import { useEffect, useRef, useState } from 'react'
import { SERVICE_ART, hasServiceArt } from '../data/serviceArt'

const stillOf = (id: string) => `/service-art/${id}.webp`

/** A small still for search results. */
export function ServiceArtThumb({ id, size }: { id: string; size: number }) {
  if (!hasServiceArt(id)) return null
  return (
    <span className="service-art-thumb" aria-hidden="true">
      <img src={stillOf(id)} alt="" width={size} height={size} loading="lazy" decoding="async" />
    </span>
  )
}

/**
 * The illustration on a service card. A loop is fetched and shown only while the pointer rests
 * on the card or keyboard focus is inside it, and never under prefers-reduced-motion.
 */
export function ServiceArt({ id }: { id: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [active, setActive] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const loops = SERVICE_ART[id] === true

  useEffect(() => {
    const card = ref.current?.closest('.card')
    if (!loops || !(card instanceof HTMLElement)) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    let hovered = false
    let focused = false
    const sync = () => {
      const next = !reduce.matches && (hovered || focused)
      setActive(next)
      if (!next) setLoaded(false)
    }
    const enter = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      hovered = true
      sync()
    }
    const leave = () => {
      hovered = false
      sync()
    }
    const focusIn = (e: FocusEvent) => {
      focused = e.target instanceof Element && e.target.matches(':focus-visible')
      sync()
    }
    const focusOut = (e: FocusEvent) => {
      if (e.relatedTarget instanceof Node && card.contains(e.relatedTarget)) return
      focused = false
      sync()
    }
    card.addEventListener('pointerenter', enter)
    card.addEventListener('pointerleave', leave)
    card.addEventListener('focusin', focusIn)
    card.addEventListener('focusout', focusOut)
    reduce.addEventListener('change', sync)
    return () => {
      card.removeEventListener('pointerenter', enter)
      card.removeEventListener('pointerleave', leave)
      card.removeEventListener('focusin', focusIn)
      card.removeEventListener('focusout', focusOut)
      reduce.removeEventListener('change', sync)
    }
  }, [loops])

  if (!hasServiceArt(id)) return null
  return (
    <span
      ref={ref}
      className={`service-art${loops ? '' : ' is-still'}${active && loaded ? ' is-playing' : ''}`}
      aria-hidden="true"
    >
      <img className="service-art-still" src={stillOf(id)} alt="" width={72} height={72} loading="lazy" decoding="async" />
      {active && (
        <img
          className="service-art-loop"
          src={`/service-art/${id}-loop.webp`}
          alt=""
          width={72}
          height={72}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
        />
      )}
    </span>
  )
}
