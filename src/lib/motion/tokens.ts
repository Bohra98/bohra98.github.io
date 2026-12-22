/**
 * Motion tokens. Every scroll and entrance animation reads from here, so timing
 * stays consistent across sections.
 */
export const dur = {
  hover: 0.2,
  reveal: 0.8,
  mask: 0.95,
  hero: 1.1,
  line: 1.1,
  image: 1.3,
  count: 1.4,
} as const

export const ease = {
  out: 'power3.out',
  inOut: 'power3.inOut',
  /** Slower settle for the editorial (Phutri) treatment. */
  editorial: 'expo.out',
} as const

export const stagger = { tight: 0.06, base: 0.09, loose: 0.12 } as const

/** Vertical travel for fade-up reveals, in px. */
export const rise = 32

/**
 * Reveals fire when the element's top crosses 88% of the viewport height.
 * clamp() keeps the start within the page, so items near the very bottom
 * (the footer) still fire at maximum scroll.
 */
export const start = 'clamp(top 88%)'

export const media = {
  motion: '(prefers-reduced-motion: no-preference)',
  desktop: '(min-width: 1024px)',
} as const
