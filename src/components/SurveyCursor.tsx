'use client'

import { useEffect, useRef, type RefObject } from 'react'

/** Nepal's bounding box, so the hero reads as a survey sheet under the pointer. */
const NORTH = 30.45
const SOUTH = 26.35
const WEST = 80.06
const EAST = 88.2

export function SurveyCursor({ area }: { area: RefObject<HTMLElement | null> }) {
  const root = useRef<HTMLDivElement>(null)
  const readout = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = area.current
    const box = root.current
    if (!el || !box || !matchMedia('(pointer: fine)').matches) return
    let frame = 0
    let x = 0
    let y = 0
    const paint = () => {
      frame = 0
      const r = el.getBoundingClientRect()
      const lon = WEST + ((x - r.left) / r.width) * (EAST - WEST)
      const lat = NORTH - ((y - r.top) / r.height) * (NORTH - SOUTH)
      box.style.setProperty('--cx', `${x - r.left}px`)
      box.style.setProperty('--cy', `${y - r.top}px`)
      if (readout.current) readout.current.textContent = `${lat.toFixed(3)}° N  ${lon.toFixed(3)}° E`
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      x = e.clientX
      y = e.clientY
      box.dataset.on = ''
      if (!frame) frame = requestAnimationFrame(paint)
    }
    const leave = () => delete box.dataset.on
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
      cancelAnimationFrame(frame)
    }
  }, [area])

  return (
    <div ref={root} className="survey-cursor pointer-events-none absolute inset-0 z-0" aria-hidden="true">
      <span className="survey-x" />
      <span className="survey-y" />
      <span className="survey-ring" />
      <span ref={readout} className="survey-readout font-mono" />
    </div>
  )
}
