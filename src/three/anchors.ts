import type { PerspectiveCamera } from 'three'

/**
 * DOM anchors: the stage draws each scene inside the on-screen box of an element
 * marked `data-anchor="name"`. Layout stays in CSS; WebGL only follows it.
 */
const cache = new Map<string, HTMLElement>()

export function anchorEl(name: string): HTMLElement | null {
  const hit = cache.get(name)
  if (hit?.isConnected) return hit
  const el = document.querySelector<HTMLElement>(`[data-anchor="${name}"]`)
  if (el) cache.set(name, el)
  else cache.delete(name)
  return el
}

export interface WorldBox {
  visible: boolean
  x: number
  y: number
  w: number
  h: number
}

/** World-space box (at z = 0) that covers the anchor's client rect. */
export function worldBox(name: string, camera: PerspectiveCamera, out: WorldBox): WorldBox {
  const el = anchorEl(name)
  if (!el) {
    out.visible = false
    return out
  }
  const r = el.getBoundingClientRect()
  const vw = window.innerWidth
  const vh = window.innerHeight
  out.visible = r.bottom > -40 && r.top < vh + 40 && r.width > 0
  const worldH = 2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360)
  const unit = worldH / vh
  out.x = (r.left + r.width / 2 - vw / 2) * unit
  out.y = -(r.top + r.height / 2 - vh / 2) * unit
  out.w = r.width * unit
  out.h = r.height * unit
  return out
}
