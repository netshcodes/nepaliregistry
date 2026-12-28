import type { SVGProps } from 'react'

const paths = {
  arrowRight: 'M5 12h14M13 6l6 6-6 6',
  arrowUpRight: 'M7 17 17 7M8 7h9v9',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm9 16-4.35-4.35',
  close: 'M6 6l12 12M18 6 6 18',
  copy: 'M9 9h10v10H9zM5 15V5h10',
  bookmark: 'M7 4h10v16l-5-3.5L7 20z',
  check: 'M5 12.5 10 17l9-10',
  info: 'M12 8h.01M11 11h1v5h1M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z',
  monitor: 'M4 5h16v11H4zM9 20h6M12 16v4',
  passport: 'M6 3h11a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6zM12 8a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm-3 9h6',
  receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3',
  car: 'M5 16V11l2-5h10l2 5v5M5 16h14M5 16v2M19 16v2M8 13h.01M16 13h.01M5 11h14',
  briefcase: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16',
  map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14',
  plane: 'M10.5 13.5 3 11l1-2 8 1 4-5c1-1 3-1.5 3.5-1S20 6 19 7l-5 4 1 8-2 1-2.5-7.5',
  github: 'M9 19c-4 1.3-4-2-6-2.5M15 21v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 0 0-6 0C6.8 2.8 5.8 3.1 5.8 3.1a4.3 4.3 0 0 0-.1 3.2A4.6 4.6 0 0 0 4.4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3M12 15v2',
  keyboard: 'M3 6h18v12H3zM7 10h.01M11 10h.01M15 10h.01M7 14h10',
  globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm-9 9h18M12 3c2.5 2.7 3.5 5.7 3.5 9s-1 6.3-3.5 9c-2.5-2.7-3.5-5.7-3.5-9s1-6.3 3.5-9Z',
} as const

export type IconName = keyof typeof paths

export function Icon({ name, size = 20, ...rest }: { name: IconName; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      <path d={paths[name]} />
    </svg>
  )
}

/** Simplified Nepal flag: two stacked pennants with a crimson field and blue border. */
export function NepalFlag({ size = 22 }: { size?: number }) {
  return (
    <svg width={size * 0.82} height={size} viewBox="0 0 82 100" aria-hidden="true" focusable="false">
      <path d="M4 2 L78 46 L30 46 L78 98 L4 98 Z" fill="#003893" />
      <path d="M11 13 L60 40 L15 40 L61 91 L11 91 Z" fill="#DC143C" />
      <path d="M17 31 a9 9 0 0 0 18 0 a9 6 0 0 1 -18 0Z" fill="#fff" />
      <circle cx="26" cy="72" r="7" fill="#fff" />
    </svg>
  )
}
