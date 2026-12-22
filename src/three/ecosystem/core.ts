import * as THREE from 'three'
import { CORE_RADIUS } from '../../lib/ecosystemLayout'
import type { Quality } from '../store'
import type { Palette } from './medallion'

/*
 * The engineering core: a faceted gold nucleus inside a clear-coated shell,
 * wrapped in a geodesic lattice whose spokes carry pulses inward, held by two
 * brushed-metal gimbals. A computational nucleus, not a glowing ball.
 */
export function createCore(quality: Quality, dot: THREE.Texture) {
  const group = new THREE.Group()
  const disposables: Array<{ dispose(): void }> = []
  const keep = <T extends { dispose(): void }>(x: T) => (disposables.push(x), x)

  // Nucleus
  const nucleusGeo = keep(new THREE.IcosahedronGeometry(CORE_RADIUS * 0.46, 0))
  const nucleusMat = keep(
    new THREE.MeshPhysicalMaterial({ metalness: 1, roughness: 0.22, flatShading: true, clearcoat: 0.6, clearcoatRoughness: 0.2 }),
  )
  const nucleus = new THREE.Mesh(nucleusGeo, nucleusMat)
  group.add(nucleus)

  // Inner facets, counter-rotating: depth inside the shell.
  const innerGeo = keep(new THREE.OctahedronGeometry(CORE_RADIUS * 0.26, 0))
  const innerMat = keep(new THREE.MeshStandardMaterial({ metalness: 0.9, roughness: 0.3, flatShading: true }))
  const inner = new THREE.Mesh(innerGeo, innerMat)
  group.add(inner)

  // Clear shell: reflections only.
  const shellGeo = keep(new THREE.SphereGeometry(CORE_RADIUS * 0.93, quality === 'high' ? 64 : 32, quality === 'high' ? 40 : 20))
  const shellMat = keep(
    new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      metalness: 0,
      roughness: 0.06,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      transparent: true,
      depthWrite: false,
      envMapIntensity: 1.6,
    }),
  )
  const shell = new THREE.Mesh(shellGeo, shellMat)
  shell.renderOrder = 2
  group.add(shell)

  // Geodesic lattice and its vertices.
  const ico = keep(new THREE.IcosahedronGeometry(CORE_RADIUS, 1))
  const latticeGeo = keep(new THREE.EdgesGeometry(ico, 1))
  const latticeMat = keep(new THREE.LineBasicMaterial({ transparent: true, depthWrite: false }))
  const lattice = new THREE.LineSegments(latticeGeo, latticeMat)
  group.add(lattice)

  const unique: THREE.Vector3[] = []
  const pos = ico.getAttribute('position')
  for (let i = 0; i < pos.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(pos, i)
    if (!unique.some((u) => u.distanceToSquared(v) < 1e-6)) unique.push(v)
  }
  const vertGeo = keep(new THREE.BufferGeometry().setFromPoints(unique))
  const vertMat = keep(
    new THREE.PointsMaterial({ size: 0.05, map: dot, transparent: true, depthWrite: false, sizeAttenuation: true }),
  )
  const verts = new THREE.Points(vertGeo, vertMat)
  lattice.add(verts)

  // Spokes from the nucleus to twelve lattice points, with pulses travelling inward.
  const spokeEnds = unique.filter((_, i) => i % 3 === 0).slice(0, 12)
  const spokeArr = new Float32Array(spokeEnds.length * 6)
  spokeEnds.forEach((v, i) => {
    spokeArr.set([0, 0, 0, v.x, v.y, v.z], i * 6)
  })
  const spokeGeo = keep(new THREE.BufferGeometry())
  spokeGeo.setAttribute('position', new THREE.BufferAttribute(spokeArr, 3))
  const spokeMat = keep(new THREE.LineBasicMaterial({ transparent: true, depthWrite: false }))
  const spokes = new THREE.LineSegments(spokeGeo, spokeMat)
  lattice.add(spokes)

  const pulseArr = new Float32Array(spokeEnds.length * 3)
  const pulseGeo = keep(new THREE.BufferGeometry())
  pulseGeo.setAttribute('position', new THREE.BufferAttribute(pulseArr, 3))
  const pulseMat = keep(
    new THREE.PointsMaterial({ size: 0.07, map: dot, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
  )
  const pulses = new THREE.Points(pulseGeo, pulseMat)
  lattice.add(pulses)

  // Gimbals
  const gimbalGeo = keep(new THREE.TorusGeometry(CORE_RADIUS * 1.22, 0.011, 8, quality === 'high' ? 160 : 96))
  const gimbalMat = keep(new THREE.MeshPhysicalMaterial({ metalness: 1, roughness: 0.32, anisotropy: 0.7, clearcoat: 0.4 }))
  const gimbalA = new THREE.Mesh(gimbalGeo, gimbalMat)
  const gimbalB = new THREE.Mesh(gimbalGeo, gimbalMat)
  gimbalA.rotation.set(Math.PI / 2.4, 0, 0.2)
  gimbalB.rotation.set(0.25, Math.PI / 2.2, 0)
  gimbalB.scale.setScalar(1.08)
  group.add(gimbalA, gimbalB)

  // Tick marks on the outer gimbal: the drawing language, in metal.
  const ticks: number[] = []
  for (let k = 0; k < 48; k++) {
    const a = (k / 48) * Math.PI * 2
    const r0 = CORE_RADIUS * 1.22
    const r1 = r0 + (k % 4 === 0 ? 0.07 : 0.035)
    ticks.push(Math.cos(a) * r0, Math.sin(a) * r0, 0, Math.cos(a) * r1, Math.sin(a) * r1, 0)
  }
  const tickGeo = keep(new THREE.BufferGeometry())
  tickGeo.setAttribute('position', new THREE.Float32BufferAttribute(ticks, 3))
  const tickMat = keep(new THREE.LineBasicMaterial({ transparent: true, depthWrite: false }))
  gimbalB.add(new THREE.LineSegments(tickGeo, tickMat))

  let flareBase = 0
  function setTheme(p: Palette) {
    nucleusMat.color.set(p.dark ? '#d2aa62' : '#a77d38')
    nucleusMat.emissive.set(p.accent)
    flareBase = p.dark ? 0.12 : 0.0
    innerMat.color.set(p.dark ? '#f1e3c2' : '#3a342c')
    shellMat.opacity = p.dark ? 0.12 : 0.2
    shellMat.color.set(p.dark ? '#ffffff' : '#fffaf0')
    latticeMat.color.set(p.dark ? p.accent : '#6f5226')
    latticeMat.opacity = p.dark ? 0.55 : 0.6
    vertMat.color.set(p.dark ? '#f3dfb5' : '#5a4420')
    spokeMat.color.set(p.accent)
    spokeMat.opacity = p.dark ? 0.22 : 0.3
    pulseMat.color.set(p.dark ? '#ffe2a8' : '#8a5a12')
    pulseMat.blending = p.dark ? THREE.AdditiveBlending : THREE.NormalBlending
    pulseMat.needsUpdate = true
    gimbalMat.color.set(p.dark ? '#8a7c66' : '#a88d5c')
    tickMat.color.set(p.dark ? '#d9c39a' : '#3a342c')
    tickMat.opacity = p.dark ? 0.55 : 0.7
  }

  /** build: 0..1 entrance; flare: 0..1 highlight when the orbits converge. */
  function update(t: number, build: number, flare: number) {
    const b = Math.min(Math.max(build, 0), 1)
    nucleus.scale.setScalar(Math.max(0.001, b) * (1 + Math.sin(t * 1.6) * 0.025))
    nucleus.rotation.set(t * 0.18, t * 0.27, 0)
    inner.rotation.set(-t * 0.4, -t * 0.22, t * 0.1)
    inner.scale.setScalar(Math.max(0.001, b))
    shell.scale.setScalar(Math.max(0.001, 0.6 + b * 0.4))
    shellMat.visible = b > 0.05
    lattice.rotation.set(t * -0.06, t * 0.09, 0)
    lattice.scale.setScalar(Math.max(0.001, 0.75 + b * 0.25))
    latticeMat.visible = b > 0.02
    gimbalA.rotation.z = 0.2 + t * 0.22
    gimbalB.rotation.x = 0.25 - t * 0.15
    gimbalA.scale.setScalar(Math.max(0.001, Math.min(1, b * 1.2)))
    gimbalB.scale.setScalar(Math.max(0.001, Math.min(1.08, b * 1.3)))
    nucleusMat.emissiveIntensity = flareBase + flare * 0.9

    spokeEnds.forEach((v, i) => {
      const f = 1 - ((t * 0.45 + i * 0.137) % 1)
      pulseArr[i * 3] = v.x * f
      pulseArr[i * 3 + 1] = v.y * f
      pulseArr[i * 3 + 2] = v.z * f
    })
    pulseGeo.attributes.position.needsUpdate = true
  }

  return {
    group,
    setTheme,
    update,
    dispose: () => disposables.forEach((d) => d.dispose()),
  }
}
