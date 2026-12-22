import * as THREE from 'three'
import { markColours, techMark } from '../../lib/techIcons'

/*
 * Medallion faces: each technology's mark, engraved on an ivory (light theme)
 * or graphite (dark theme) disc. Drawn unlit, so every mark keeps its exact
 * colour and contrast in both themes.
 */

export interface Palette {
  dark: boolean
  /** Medallion body: brushed champagne (light) or graphite (dark). */
  coin: string
  coinRough: number
  face: [string, string]
  ink: string
  accent: string
  ring: string
  ringOpacity: number
  link: string
  linkOpacity: number
}

export function palette(dark: boolean, accent: string): Palette {
  return dark
    ? {
        dark,
        coin: '#47423b',
        coinRough: 0.3,
        face: ['#3a3631', '#24221f'],
        ink: '#eee8dc',
        accent,
        ring: '#d9cbb0',
        ringOpacity: 0.26,
        link: '#c9a564',
        linkOpacity: 0.32,
      }
    : {
        dark,
        coin: '#b89c68',
        coinRough: 0.34,
        face: ['#fbf7ee', '#e9e0cc'],
        ink: '#26231f',
        accent,
        ring: '#3a342c',
        ringOpacity: 0.42,
        link: '#8a6424',
        linkOpacity: 0.42,
      }
}

/** Keep brand colours, but never let a mark disappear into its face. */
function markColour(hex: string, p: Palette) {
  const c = markColours(hex)
  return p.dark ? c.dark : c.light
}

const fontFamily = () =>
  getComputedStyle(document.documentElement).getPropertyValue('--font-sans').trim() || 'system-ui, sans-serif'

function drawMark(g: CanvasRenderingContext2D, icon: string, size: number, colour: (hex: string) => string, textColour: string) {
  const mark = techMark(icon)
  const c = size / 2
  if (mark.kind === 'path') {
    const s = (size * 0.6) / 24
    g.save()
    g.translate(c - 12 * s, c - 12 * s)
    g.scale(s, s)
    g.fillStyle = colour(mark.hex)
    g.fill(new Path2D(mark.path))
    g.restore()
    return
  }
  const text = mark.text
  const weight = text === 'OpenAI' ? 600 : 700
  const px = text === 'OpenAI' ? size * 0.2 : text === 'aws' ? size * 0.32 : size * 0.29
  g.fillStyle = textColour
  g.font = `${weight} ${px}px ${fontFamily()}`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(text, c, c + px * 0.04)
}

export function medallionTextures(icon: string, p: Palette, size: number) {
  const make = () => {
    const c = document.createElement('canvas')
    c.width = c.height = size
    return [c, c.getContext('2d')!] as const
  }
  const half = size / 2

  const [colourCanvas, g] = make()
  const grad = g.createRadialGradient(half * 0.7, half * 0.6, size * 0.05, half, half, half)
  grad.addColorStop(0, p.face[0])
  grad.addColorStop(1, p.face[1])
  g.fillStyle = grad
  g.beginPath()
  g.arc(half, half, half, 0, Math.PI * 2)
  g.fill()
  // An engraved register ring, like a gauge bezel.
  g.strokeStyle = p.accent
  g.globalAlpha = 0.55
  g.lineWidth = Math.max(1, size / 128)
  g.beginPath()
  g.arc(half, half, half * 0.9, 0, Math.PI * 2)
  g.stroke()
  g.globalAlpha = 1
  drawMark(g, icon, size, (hex) => markColour(hex, p), p.ink)

  const map = new THREE.CanvasTexture(colourCanvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 4
  return map
}

/** A soft round sprite for the data particles. */
export function dotTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(0.35, 'rgba(255,255,255,0.8)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(c)
}

/** A soft contact shadow under the system. */
export function shadowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(64, 64, 2, 64, 64, 64)
  grad.addColorStop(0, 'rgba(0,0,0,0.5)')
  grad.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
}

/** A discipline label for the cluster stage, set in the page's mono face. */
export function labelTexture(text: string, colour: string) {
  const mono = getComputedStyle(document.documentElement).getPropertyValue('--font-mono').trim() || 'ui-monospace, monospace'
  const px = 44
  const c = document.createElement('canvas')
  const g = c.getContext('2d')!
  g.font = `500 ${px}px ${mono}`
  const w = Math.ceil(g.measureText(text).width) + 24
  c.width = w
  c.height = px + 24
  g.font = `500 ${px}px ${mono}`
  g.fillStyle = colour
  g.textBaseline = 'middle'
  g.fillText(text, 12, c.height / 2)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return { tex, aspect: c.width / c.height }
}
