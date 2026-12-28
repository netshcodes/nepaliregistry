import type { CSSProperties } from 'react'

/**
 * Topographic survey lines for the hero, generated deterministically at build time
 * so they ship as static SVG. Each summit is a stack of irregular closed contours.
 */
interface Summit {
  x: number
  y: number
  rings: number
  base: number
  step: number
  stretch: number
  seed: number
  dx: string
  dy: string
  rot: string
  dur: string
}

const SUMMITS: Summit[] = [
  { x: 1180, y: 250, rings: 16, base: 22, step: 26, stretch: 1.35, seed: 1.7, dx: '22px', dy: '-12px', rot: '1.2deg', dur: '70s' },
  { x: 820, y: 520, rings: 11, base: 18, step: 28, stretch: 1.6, seed: 4.2, dx: '-18px', dy: '10px', rot: '-1deg', dur: '84s' },
  { x: 260, y: 200, rings: 12, base: 16, step: 27, stretch: 1.25, seed: 2.9, dx: '16px', dy: '14px', rot: '1.6deg', dur: '76s' },
  { x: 1520, y: 640, rings: 9, base: 20, step: 30, stretch: 1.5, seed: 6.1, dx: '-14px', dy: '-16px', rot: '-1.4deg', dur: '90s' },
]

function ring(s: Summit, k: number) {
  const r0 = s.base + k * s.step
  const pts: string[] = []
  const n = 96
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2
    const wobble =
      0.11 * Math.sin(3 * a + s.seed + k * 0.37) +
      0.07 * Math.sin(5 * a - s.seed * 0.6 + k * 0.21) +
      0.045 * Math.sin(8 * a + s.seed * 1.3 - k * 0.15) +
      0.03 * Math.sin(13 * a + k * 0.5)
    const r = r0 * (1 + wobble * Math.min(1, 0.45 + k * 0.08))
    const x = s.x + Math.cos(a) * r * s.stretch - k * 2.2
    const y = s.y + Math.sin(a) * r * 0.78 + k * 1.6
    pts.push(`${x.toFixed(1)} ${y.toFixed(1)}`)
  }
  return `M${pts.join('L')}Z`
}

const GROUPS = SUMMITS.map((s) => ({ s, paths: Array.from({ length: s.rings }, (_, k) => ring(s, k)) }))

/** Long ridge lines that run across the whole range, like index contours on a survey sheet. */
const RIDGES = Array.from({ length: 7 }, (_, j) => {
  const y0 = 600 + j * 46
  let d = `M-40 ${y0}`
  for (let x = 0; x <= 1720; x += 40) {
    const y = y0 - 70 * Math.exp(-(((x - 1180) / 380) ** 2)) - 44 * Math.exp(-(((x - 300) / 300) ** 2)) + 12 * Math.sin(x / 90 + j)
    d += `L${x} ${y.toFixed(1)}`
  }
  return d
})

export function Contours() {
  return (
    <svg
      className="absolute inset-0 h-full w-full"
      viewBox="0 0 1680 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <g fill="none" stroke="#f4f1ea" strokeWidth="1" vectorEffect="non-scaling-stroke" opacity="0.06">
        {GROUPS.map(({ s, paths }) => (
          <g
            key={s.seed}
            className="contour-drift"
            style={{ '--dx': s.dx, '--dy': s.dy, '--rot': s.rot, '--dur': s.dur, transformOrigin: `${s.x}px ${s.y}px` } as CSSProperties}
          >
            {paths.map((d, k) => (
              <path key={k} d={d} strokeWidth={k % 4 === 0 ? 1.6 : 1} />
            ))}
          </g>
        ))}
        {RIDGES.map((d, j) => (
          <path key={j} d={d} />
        ))}
      </g>
      <g fill="none" strokeWidth="1.4" vectorEffect="non-scaling-stroke">
        <path
          d={GROUPS[0].paths[5]}
          pathLength={1}
          stroke="#b8924a"
          opacity="0.5"
          className="contour-trace"
          style={{ '--dur': '18s' } as CSSProperties}
        />
        <path
          d={GROUPS[1].paths[3]}
          pathLength={1}
          stroke="#c8102e"
          opacity="0.45"
          className="contour-trace"
          style={{ '--dur': '24s' } as CSSProperties}
        />
      </g>
    </svg>
  )
}
