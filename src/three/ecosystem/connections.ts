import * as THREE from 'three'
import type { Quality } from '../store'
import type { Palette } from './medallion'

/*
 * Live connections between related technologies: quadratic curves that bow
 * toward the core, with data particles travelling along them. Links touching
 * the focused technology light up in the accent; the rest step back.
 */
export function createConnections(links: Array<[number, number]>, quality: Quality, dot: THREE.Texture) {
  const SEG = quality === 'high' ? 16 : 10
  const PER = quality === 'high' ? 2 : 1
  const group = new THREE.Group()

  const linePos = new Float32Array(links.length * SEG * 2 * 3)
  const lineCol = new Float32Array(links.length * SEG * 2 * 4)
  const lineGeo = new THREE.BufferGeometry()
  lineGeo.setAttribute('position', new THREE.BufferAttribute(linePos, 3).setUsage(THREE.DynamicDrawUsage))
  lineGeo.setAttribute('color', new THREE.BufferAttribute(lineCol, 4).setUsage(THREE.DynamicDrawUsage))
  const lineMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false })
  const lines = new THREE.LineSegments(lineGeo, lineMat)
  lines.frustumCulled = false
  group.add(lines)

  const count = links.length * PER
  const dotPos = new Float32Array(count * 3)
  const dotGeo = new THREE.BufferGeometry()
  dotGeo.setAttribute('position', new THREE.BufferAttribute(dotPos, 3).setUsage(THREE.DynamicDrawUsage))
  const dotMat = new THREE.PointsMaterial({ size: 0.075, map: dot, transparent: true, depthWrite: false })
  const dots = new THREE.Points(dotGeo, dotMat)
  dots.frustumCulled = false
  group.add(dots)

  const base = new THREE.Color()
  const hot = new THREE.Color()
  let baseAlpha = 0.35

  function setTheme(p: Palette) {
    base.set(p.link)
    hot.set(p.dark ? '#f0cf8e' : '#7a4f10')
    baseAlpha = p.linkOpacity
    dotMat.color.set(p.dark ? '#ffdf9e' : '#7a4f10')
    dotMat.blending = p.dark ? THREE.AdditiveBlending : THREE.NormalBlending
    dotMat.needsUpdate = true
  }

  const a = new THREE.Vector3()
  const b = new THREE.Vector3()
  const c = new THREE.Vector3()
  const q = (t: number, out: THREE.Vector3) => {
    const u = 1 - t
    return out.set(
      u * u * a.x + 2 * u * t * c.x + t * t * b.x,
      u * u * a.y + 2 * u * t * c.y + t * t * b.y,
      u * u * a.z + 2 * u * t * c.z + t * t * b.z,
    )
  }
  const p0 = new THREE.Vector3()
  const p1 = new THREE.Vector3()

  /**
   * positions: node positions (xyz per node) in this group's space.
   * focus: index of the focused node or -1. reveal: 0..1 overall visibility.
   */
  function update(positions: Float32Array, focus: number, reveal: number, boost: number, t: number) {
    let li = 0
    let ci = 0
    links.forEach(([ia, ib], k) => {
      a.fromArray(positions, ia * 3)
      b.fromArray(positions, ib * 3)
      c.addVectors(a, b).multiplyScalar(0.3)
      const touched = focus >= 0 && (ia === focus || ib === focus)
      const col = touched ? hot : base
      const alpha = reveal * (touched ? 1 : focus >= 0 ? baseAlpha * 0.35 : Math.min(1, baseAlpha * boost))
      for (let s = 0; s < SEG; s++) {
        q(s / SEG, p0)
        q((s + 1) / SEG, p1)
        linePos.set([p0.x, p0.y, p0.z, p1.x, p1.y, p1.z], li)
        li += 6
        for (let v = 0; v < 2; v++) {
          lineCol.set([col.r, col.g, col.b, alpha], ci)
          ci += 4
        }
      }
      for (let n = 0; n < PER; n++) {
        const speed = 0.16 + ((k * 7) % 5) * 0.025
        let f = (t * speed + n / PER + k * 0.173) % 1
        if (k % 2) f = 1 - f
        q(f, p0)
        dotPos.set([p0.x, p0.y, p0.z], (k * PER + n) * 3)
      }
    })
    lineGeo.attributes.position.needsUpdate = true
    lineGeo.attributes.color.needsUpdate = true
    dotGeo.attributes.position.needsUpdate = true
    dotMat.opacity = reveal * (focus >= 0 ? 0.6 : 0.9)
  }

  return {
    group,
    setTheme,
    update,
    dispose: () => {
      lineGeo.dispose()
      lineMat.dispose()
      dotGeo.dispose()
      dotMat.dispose()
    },
  }
}
