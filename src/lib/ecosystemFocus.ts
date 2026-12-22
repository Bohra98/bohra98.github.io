/*
 * Which technology is in focus in the hero ecosystem, shared between the DOM
 * (keyboard list, tooltip, SVG fallback) and the WebGL scene. A plain store:
 * the scene reads it every frame without React renders; the tooltip subscribes
 * to changes of focus, and to position updates through a separate channel.
 */
export type FocusSource = 'pointer' | 'keyboard' | 'touch'

export const ecoFocus = {
  id: null as string | null,
  source: null as FocusSource | null,
  /** Tooltip anchor in px, relative to the hero figure's anchor box. Written by the scene. */
  x: 0,
  y: 0,
  placed: false,
}

const changes = new Set<() => void>()
const moves = new Set<() => void>()

export function setFocus(id: string | null, source: FocusSource | null) {
  if (ecoFocus.id === id && ecoFocus.source === source) return
  ecoFocus.id = id
  ecoFocus.source = id ? source : null
  ecoFocus.placed = false
  changes.forEach((fn) => fn())
}

/** Clear focus only if it came from this source (pointer leaving never drops keyboard focus). */
export function clearFocus(source: FocusSource) {
  if (ecoFocus.source === source) setFocus(null, null)
}

export function placeFocus(x: number, y: number) {
  ecoFocus.x = x
  ecoFocus.y = y
  ecoFocus.placed = true
  moves.forEach((fn) => fn())
}

export function onFocusChange(fn: () => void) {
  changes.add(fn)
  return () => {
    changes.delete(fn)
  }
}

export function onFocusMove(fn: () => void) {
  moves.add(fn)
  return () => {
    moves.delete(fn)
  }
}

export const getFocusId = () => ecoFocus.id
