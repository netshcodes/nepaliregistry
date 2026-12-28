import { useEffect, useRef, useState } from 'react'

const rays = (cx: number, cy: number, r1: number, r2: number, n: number, from = 0, to = 360) =>
  Array.from({ length: n }, (_, i) => {
    const step = (to - from) / (to - from === 360 ? n : n - 1)
    const a = ((from + i * step) * Math.PI) / 180
    const w = (Math.PI / n) * (to - from === 360 ? 0.9 : 0.45)
    const p = (ang: number, r: number) => `${(cx + r * Math.cos(ang)).toFixed(2)},${(cy + r * Math.sin(ang)).toFixed(2)}`
    return `M${p(a - w, r1)}L${p(a, r2)}L${p(a + w, r1)}Z`
  }).join('')

/** Nepal's double pennant: crimson field, blue border, moon above and sun below. */
function NepalFlagShape() {
  return (
    <g>
      <path d="M0 0 96 58H32l64 64H0Z" fill="#003893" />
      <path d="M5 9 78 53H20l64 64H5Z" fill="#DC143C" />
      <g fill="#fff">
        <path d="M13 33a11 11 0 0 0 22 0a11 8 0 0 1-22 0Z" />
        <circle cx="24" cy="31.5" r="4.2" />
        <path d={rays(24, 31.5, 5.2, 8.6, 8, 200, 340)} />
        <circle cx="24" cy="91" r="8" />
        <path d={rays(24, 91, 8.8, 14, 12)} />
      </g>
    </g>
  )
}

const SLICES = 6

/**
 * The flag waves by sliding thin vertical slices up and down out of phase (transform only),
 * so it costs no filters and pauses when off screen.
 */
export function FlagBadge() {
  const ref = useRef<HTMLSpanElement>(null)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => setPaused(!e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const w = 100 / SLICES
  return (
    <span ref={ref} className={`title-badge flag-badge${paused ? ' is-paused' : ''}`} aria-hidden="true">
      <svg viewBox="-4 -6 108 134" width="100%" height="100%" focusable="false">
        <defs>
          <g id="np-flag">
            <NepalFlagShape />
          </g>
          {Array.from({ length: SLICES }, (_, i) => (
            <clipPath id={`np-slice-${i}`} key={i}>
              <rect x={i * w - (i ? 0.4 : 6)} y="-6" width={w + 0.8 + (i ? 0 : 6) + (i === SLICES - 1 ? 6 : 0)} height="134" />
            </clipPath>
          ))}
        </defs>
        {Array.from({ length: SLICES }, (_, i) => (
          <g key={i} clipPath={`url(#np-slice-${i})`}>
            <g className="flag-slice" style={{ ['--i' as string]: i, ['--amp' as string]: `${(i / (SLICES - 1)) * 2.6}px` }}>
              <use href="#np-flag" />
            </g>
          </g>
        ))}
      </svg>
    </span>
  )
}

export function RegistryBadge() {
  return (
    <span className="title-badge reg-badge" aria-hidden="true">
      <img src="/logo.webp" alt="" width={64} height={64} decoding="async" />
    </span>
  )
}
