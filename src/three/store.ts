/**
 * Shared, mutable state between the DOM and the WebGL stage. Plain objects on
 * purpose: the render loop reads them every frame without causing React renders.
 */
export type Quality = 'high' | 'lite'

export const stage = {
  /** 0 at the top of the hero, 1 once the hero has scrolled away. Written by GSAP. */
  heroProgress: 0,
  /** Pointer in normalised device coordinates (-1..1), smoothed by the stage. */
  pointer: { x: 0, y: 0 },
  /** Set by the stage once its first frame has rendered. */
  ready: false,
}

const listeners = new Set<(ready: boolean) => void>()

export function setStageReady(ready: boolean) {
  stage.ready = ready
  listeners.forEach((fn) => fn(ready))
}

export function onStageReady(fn: (ready: boolean) => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

/** Can this device run the 3D stage, and at what quality? `null` means show the static drawings. */
export function detectQuality(): Quality | null {
  if (typeof window === 'undefined') return null
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number }
  if (nav.connection?.saveData || /jsdom/i.test(navigator.userAgent)) return null
  try {
    const c = document.createElement('canvas')
    const gl = c.getContext('webgl2') || c.getContext('webgl')
    if (!gl) return null
  } catch {
    return null
  }
  const coarse = window.matchMedia('(pointer: coarse)').matches
  // Phones get the designed static drawings rather than a 240 KB WebGL download.
  if (coarse && window.innerWidth < 768) return null
  const lowMemory = (nav.deviceMemory ?? 8) <= 2
  if (lowMemory) return null
  const fewCores = (navigator.hardwareConcurrency ?? 8) <= 4
  return coarse || fewCores || window.innerWidth < 768 ? 'lite' : 'high'
}

/** Read a theme token (RGB channels like "214 162 78") as 0..1 floats. */
export function token(name: string): [number, number, number] {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  const [r, g, b] = raw.split(/\s+/).map(Number)
  return [(r || 0) / 255, (g || 0) / 255, (b || 0) / 255]
}

export function isDark() {
  return document.documentElement.dataset.theme !== 'light'
}
