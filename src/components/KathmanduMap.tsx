import { useEffect, useRef, type CSSProperties } from 'react'
import { useApp } from '../state'
import { Link } from '../lib/router'
import { KTM_H, KTM_W, OFFICES, RING_ROAD, RIVERS, ROADS } from '../data/kathmanduMap'

const at = ([x, y]: readonly [number, number]) => ({ left: `${(x / KTM_W) * 100}%`, top: `${(y / KTM_H) * 100}%` })

/** Dim line work of central Kathmandu with a dot at each office; purely decorative. */
export function KathmanduBackdrop() {
  const ref = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const svg = ref.current
    if (!svg || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => svg.classList.toggle('is-paused', !e.isIntersecting))
    io.observe(svg)
    return () => io.disconnect()
  }, [])

  return (
    <svg ref={ref} className="ktm-frame ktm-map" viewBox={`0 0 ${KTM_W} ${KTM_H}`} aria-hidden="true" focusable="false">
      <path className="ktm-roads" d={ROADS} />
      <path className="ktm-rivers" d={RIVERS} />
      <path className="ktm-ring" d={RING_ROAD} />
      {OFFICES.map((o, i) => (
        <g key={o.id} className={o.phone ? 'ktm-pin' : 'ktm-pin is-wide'} style={{ '--i': i } as CSSProperties}>
          <circle className="ktm-pulse" cx={o.at[0]} cy={o.at[1]} r="6" />
          <circle className="ktm-dot" cx={o.at[0]} cy={o.at[1]} r="5" />
        </g>
      ))}
    </svg>
  )
}

const highlight = (id: string, on: boolean) => document.getElementById(`portal-${id}`)?.classList.toggle('is-pinned', on)

/**
 * The office labels over the map, as links that point out each office's card on hover or focus and
 * jump to it on click. Shown only where there is room beside the page's text; also credits OSM.
 */
export function KathmanduPins() {
  const { t, lang } = useApp()
  return (
    <>
      <div className="ktm-frame ktm-pins" role="group" aria-label={t('mapOffices')}>
        {OFFICES.map((o) => (
          <Link
            key={o.id}
            href={`/registry#portal-${o.id}`}
            className={`ktm-pin-link side-${o.side}`}
            style={at(o.at)}
            onPointerEnter={() => highlight(o.id, true)}
            onPointerLeave={() => highlight(o.id, false)}
            onFocus={() => highlight(o.id, true)}
            onBlur={() => highlight(o.id, false)}
          >
            <span className={`ktm-label${lang === 'ne' ? ' ne' : ''}`}>
              {lang === 'ne' ? o.ne : o.en}
              <span className="sr-only">, {t('showInRegistry')}</span>
            </span>
          </Link>
        ))}
      </div>
      <a className="map-credit" lang="en" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
        © OpenStreetMap contributors
      </a>
    </>
  )
}
