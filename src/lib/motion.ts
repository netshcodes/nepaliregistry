/** america.gov's transition curve, used for CSS and as the GSAP/Motion default. */
export const EASE_OUT = [0.22, 1, 0.36, 1] as const

export const spring = {
  snappy: { type: 'spring', stiffness: 520, damping: 40, mass: 0.8 },
  panel: { type: 'spring', stiffness: 420, damping: 34, mass: 0.9 },
  soft: { type: 'spring', stiffness: 260, damping: 30 },
} as const
