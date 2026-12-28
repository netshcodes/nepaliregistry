import { useId } from 'react'

/**
 * A strip of Dhaka-cloth weave: stepped diamonds in flag crimson and blue on a warm
 * ground, framed by a woven zigzag. Colours come from the --dhaka-* theme tokens.
 */
export function DhakaBand({ className = '' }: { className?: string }) {
  const id = `dhaka-${useId().replace(/:/g, '')}`
  return (
    <svg className={`dhaka ${className}`} aria-hidden="true" focusable="false" preserveAspectRatio="none">
      <defs>
        <pattern id={id} width="24" height="12" patternUnits="userSpaceOnUse">
          <rect className="d-bg" width="24" height="12" />
          <rect className="d-3" width="24" height="1" />
          <rect className="d-3" y="11" width="24" height="1" />
          <path className="d-1" d="M11 2h2v1h1v1h1v1h1v2h-1v1h-1v1h-1v1h-2v-1h-1v-1H9V7H8V5h1V4h1V3h1Z" />
          <rect className="d-4" x="11" y="5" width="2" height="2" />
          <path className="d-2" d="M0 3h1v1h1v1h1v2H2v1H1v1H0Z M24 3h-1v1h-1v1h-1v2h1v1h1v1h1Z" />
          <rect className="d-4" x="0" y="5" width="1" height="2" />
          <rect className="d-4" x="23" y="5" width="1" height="2" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}
