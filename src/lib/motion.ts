/** Shared ease-out curve, mirrored by --ease-out in CSS. */
export const EASE_OUT = [0.22, 1, 0.36, 1] as const

export const spring = {
  snappy: { type: 'spring', stiffness: 520, damping: 40, mass: 0.8 },
  panel: { type: 'spring', stiffness: 420, damping: 34, mass: 0.9 },
  soft: { type: 'spring', stiffness: 260, damping: 30 },
  hover: { type: 'spring', stiffness: 380, damping: 26, mass: 0.6 },
} as const
