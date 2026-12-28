import { useEffect, useRef, type CSSProperties } from 'react'

type Pt = readonly [number, number]

/** Flags hung at even steps along a sagging string (a quadratic curve from `a` to `b` through `sag`). */
function flagsOn(a: Pt, sag: Pt, b: Pt, count: number, size: number) {
  const out: { x: number; y: number; i: number }[] = []
  for (let i = 0; i < count; i++) {
    const t = 0.06 + (0.88 * i) / Math.max(1, count - 1)
    const u = 1 - t
    out.push({ x: u * u * a[0] + 2 * u * t * sag[0] + t * t * b[0] - size / 2, y: u * u * a[1] + 2 * u * t * sag[1] + t * t * b[1], i })
  }
  return out
}

const curve = (a: Pt, sag: Pt, b: Pt) => `M${a[0]} ${a[1]}Q${sag[0]} ${sag[1]} ${b[0]} ${b[1]}`

function Lungta({ a, sag, b, count, size = 13, offset = 0 }: { a: Pt; sag: Pt; b: Pt; count: number; size?: number; offset?: number }) {
  return (
    <g>
      <path className="gumba-line gumba-string" d={curve(a, sag, b)} />
      {flagsOn(a, sag, b, count, size).map((f) => (
        <rect
          key={f.i}
          className={`lungta c${(f.i + offset) % 5}`}
          x={f.x}
          y={f.y}
          width={size}
          height={size * 1.3}
          rx="1.5"
          style={{ '--d': `${-((f.i * 0.37 + offset) % 3).toFixed(2)}s` } as CSSProperties}
        />
      ))}
    </g>
  )
}

/** A Boudha-style stupa standing on `x`, `y` (the centre of its lowest terrace), at `s` scale. */
function Stupa({ x, y, s }: { x: number; y: number; s: number }) {
  const rings = Array.from({ length: 13 }, (_, i) => {
    const ry = -110 - i * 6.2
    const hw = 21 - i * 1.15
    return `M${-hw} ${ry}H${hw}`
  }).join('')
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        className="gumba-line"
        d="M-170 0H170M-150 0V-16H150V0M-128 -16V-30H128V-16M-106 -30V-42H106V-30M-94 -42A94 80 0 0 1 94 -42"
      />
      <rect className="gumba-line" x="-30" y="-150" width="60" height="28" rx="2" />
      <path className="gumba-line gumba-eyes" d="M-21 -137q7-5 14 0M7 -137q7-5 14 0M0 -133q3 4 0 8" />
      <path className="gumba-line" d={`M-22 -122V-150M22 -122V-150M-21 -150L-7 -232M21 -150L7 -232${rings}`} />
      <path className="gumba-line" d="M-15 -232Q0 -244 15 -232ZM0 -244V-258" />
      <circle className="gumba-line" cx="0" cy="-261" r="3" />
    </g>
  )
}

function Chorten({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <path
      className="gumba-line"
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M-26 0H26V-10H-26ZM-20 -10V-18H20V-10M-14 -18A14 14 0 0 1 14 -18M-4 -31L-2 -58H2L4 -31M-6 -58Q0 -64 6 -58Z"
    />
  )
}

function ManiWall({ x, y, w }: { x: number; y: number; w: number }) {
  const joints = Array.from({ length: Math.floor(w / 26) }, (_, i) => {
    const jx = x + 13 + i * 26
    return `M${jx} ${y - 20}v8M${jx + 13} ${y - 12}v9`
  }).join('')
  return (
    <g>
      <path className="gumba-line" d={`M${x} ${y}V${y - 18}Q${x} ${y - 26} ${x + 10} ${y - 26}H${x + w - 10}Q${x + w} ${y - 26} ${x + w} ${y - 18}V${y}`} />
      <path className="gumba-line gumba-faint" d={`M${x + 4} ${y - 12}H${x + w - 4}${joints}`} />
    </g>
  )
}

/**
 * /method's backdrop: a line-drawn hillside gumba with prayer-flag strings, one family with the home
 * ridgeline and the Kathmandu map. Decorative only; the flags sway by transform and stop off screen.
 */
export function GumbaBackdrop() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => el.classList.toggle('is-paused', !e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={ref} className="gumba" aria-hidden="true">
      <svg className="gumba-wide" viewBox="0 0 1440 440" preserveAspectRatio="xMaxYMax meet" focusable="false">
        <path className="gumba-line gumba-faint" d="M-900 398C-500 410-200 392 0 404C260 386 520 398 780 390S1180 372 1440 380" />
        <Lungta a={[1290, 196]} sag={[1200, 286]} b={[1120, 330]} count={9} />
        <Lungta a={[1290, 196]} sag={[1370, 250]} b={[1440, 258]} count={7} offset={2} />
        <path className="gumba-line" d="M1120 388V326" />
        <Stupa x={1290} y={396} s={0.78} />
        <ManiWall x={262} y={398} w={208} />
        <Chorten x={120} y={400} s={1.1} />
        <Chorten x={186} y={398} s={0.8} />
      </svg>
      <svg className="gumba-narrow" viewBox="0 0 400 520" preserveAspectRatio="xMaxYMax meet" focusable="false">
        <path className="gumba-line gumba-faint" d="M-800 506C-400 498-200 512 0 510C120 500 260 506 400 498" />
        <Lungta a={[362, 420]} sag={[330, 446]} b={[300, 460]} count={4} size={10} />
        <path className="gumba-line" d="M300 504V456" />
        <Stupa x={362} y={506} s={0.34} />
      </svg>
    </div>
  )
}
