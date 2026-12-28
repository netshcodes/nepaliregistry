import { useId } from 'react'

/** The brass register seal: a slowly turning legend around the live count. */
export function Seal({ live, total, caption, className = '' }: { live: string; total: string; caption: string; className?: string }) {
  const id = useId()
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true" focusable="false">
      <defs>
        <path id={id} d="M100 100m-79 0a79 79 0 1 1 158 0a79 79 0 1 1-158 0" />
      </defs>
      <g className="seal-spin">
        <circle cx="100" cy="100" r="97" fill="none" stroke="#b8924a" strokeWidth="1.2" />
        <circle cx="100" cy="100" r="92" fill="none" stroke="#b8924a" strokeOpacity="0.5" strokeWidth="0.8" strokeDasharray="1.5 3.2" />
        <text fill="#d9bd85" fontSize="14" fontFamily="var(--font-display)">
          <textPath href={`#${id}`} textLength="492" lengthAdjust="spacing">
            VERIFIED · .GOV.NP · <tspan fontFamily="var(--font-deva-display)" fontSize="13">प्रमाणित</tspan> · VERIFIED · .GOV.NP ·{' '}
            <tspan fontFamily="var(--font-deva-display)" fontSize="13">प्रमाणित</tspan> ·
          </textPath>
        </text>
      </g>
      <circle cx="100" cy="100" r="64" fill="#b8924a" fillOpacity="0.1" stroke="#b8924a" strokeWidth="1.2" />
      <circle cx="100" cy="100" r="58" fill="none" stroke="#b8924a" strokeOpacity="0.45" strokeWidth="0.8" />
      <path d="M100 47l3.2 6.6 7.2 1-5.2 5.1 1.2 7.2-6.4-3.4-6.4 3.4 1.2-7.2-5.2-5.1 7.2-1z" fill="#b8924a" />
      <text x="100" y="118" textAnchor="middle" fill="#f4f1ea" fontSize="46" fontFamily="var(--font-display)">
        {live}
      </text>
      <text x="100" y="138" textAnchor="middle" fill="#d9bd85" fontSize="10" fontFamily="var(--font-mono)" letterSpacing={/^[\x20-\x7e]*$/.test(caption) ? 1.6 : 0}>
        / {total} {caption}
      </text>
    </svg>
  )
}

/** Small brass seal for register entries that answered a live check. */
export function SealMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="11" fill="none" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="12" cy="12" r="8.4" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="0.9" strokeDasharray="1.2 1.6" />
      <path d="M8.2 12.3l2.5 2.4 5.1-5.3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
