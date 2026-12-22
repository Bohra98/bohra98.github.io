import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { allTechs, ecosystem, techLinks } from '../../data/ecosystem'
import { CLUSTER_RADIUS, NODE_RADIUS, ORBITS, VIEW_TILT, nodeAngle } from '../../lib/ecosystemLayout'
import { anchorEl, worldBox, type WorldBox } from '../anchors'
import { clearFocus, ecoFocus, placeFocus, setFocus } from '../../lib/ecosystemFocus'
import { isDark, stage, token, type Quality } from '../store'
import { createCore } from './core'
import { createConnections } from './connections'
import { dotTexture, labelTexture, medallionTextures, palette, shadowTexture, type Palette } from './medallion'

/*
 * "Engineering Universe": a computational core inside five tilted orbits, one
 * per discipline, carrying technology medallions. Scroll choreography, read
 * from stage.heroProgress (0 at the top of the hero, 1 once it has left):
 *   entrance  core assembles, orbits draw on, medallions arrive, links appear
 *   0.04-0.30 the orbits gather into five discipline clusters facing the viewer
 *   0.34-0.56 the clusters converge into the core, which flares
 *   0.50-0.75 the whole system settles down toward the work section
 */

const ANCHOR = 'ecosystem'

const clamp01 = (x: number) => Math.min(Math.max(x, 0), 1)
const smooth = (x: number) => {
  const t = clamp01(x)
  return t * t * (3 - 2 * t)
}
const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3)
const backOut = (x: number) => {
  const t = clamp01(x)
  const c = 1.4
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2)
}
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

const LABELS: Record<string, string> = {
  frontend: 'Frontend',
  backend: 'Backend',
  ai: 'AI engineering',
  data: 'Databases',
  cloud: 'Cloud and infrastructure',
}

const indexOf = new Map(allTechs.map((t, i) => [t.id, i]))
const linkIdx = techLinks.map(([a, b]) => [indexOf.get(a)!, indexOf.get(b)!] as [number, number])
const related = allTechs.map((_, i) => new Set(linkIdx.flatMap(([a, b]) => (a === i ? [b] : b === i ? [a] : []))))

function build(quality: Quality) {
  const dot = dotTexture()
  const shadowTex = shadowTexture()
  const texSize = quality === 'high' ? 256 : 160

  const root = new THREE.Group()
  const system = new THREE.Group()
  root.add(system)

  const core = createCore(quality, dot)
  system.add(core.group)

  // Shared medallion parts.
  const coinGeo = new THREE.CylinderGeometry(NODE_RADIUS, NODE_RADIUS, 0.07, 48, 1)
  coinGeo.rotateX(Math.PI / 2)
  const faceGeo = new THREE.CircleGeometry(NODE_RADIUS * 0.92, 48)
  const edgeGeo = new THREE.TorusGeometry(NODE_RADIUS * 0.985, 0.007, 6, 64)
  const coinMat = new THREE.MeshPhysicalMaterial({ metalness: 1, anisotropy: 0.8, clearcoat: 0.35, clearcoatRoughness: 0.3 })
  const edgeMat = new THREE.MeshBasicMaterial({ transparent: true })

  type Node = {
    k: number
    id: string
    orbit: number
    j: number
    holder: THREE.Group
    bill: THREE.Group
    face: THREE.Mesh<THREE.CircleGeometry, THREE.MeshBasicMaterial>
    hover: number
    world: THREE.Vector3
  }
  const nodes: Node[] = []
  const faces: THREE.Object3D[] = []
  const orbits = ORBITS.map((orbit, i) => {
    const group = ecosystem.find((g) => g.id === orbit.group)!
    const tiltG = new THREE.Group()
    tiltG.rotation.set(orbit.incl, 0, orbit.azim, 'ZXY')
    const spinG = new THREE.Group()
    tiltG.add(spinG)
    system.add(tiltG)

    const pts: THREE.Vector3[] = []
    for (let s = 0; s <= 160; s++) {
      const a = (s / 160) * Math.PI * 2
      pts.push(new THREE.Vector3(Math.cos(a) * orbit.radius, Math.sin(a) * orbit.radius, 0))
    }
    const ringGeo = new THREE.BufferGeometry().setFromPoints(pts)
    const ringMat = new THREE.LineBasicMaterial({ transparent: true, depthWrite: false })
    const ring = new THREE.Line(ringGeo, ringMat)
    spinG.add(ring)

    group.techs.forEach((tech, j) => {
      const k = indexOf.get(tech.id)!
      const holder = new THREE.Group()
      const a = nodeAngle(orbit, j, group.techs.length)
      holder.position.set(Math.cos(a) * orbit.radius, Math.sin(a) * orbit.radius, 0)
      const bill = new THREE.Group()
      const coin = new THREE.Mesh(coinGeo, coinMat)
      // Unlit on purpose: marks keep their exact colours in both themes; the metal coin carries the lighting.
      const faceMat = new THREE.MeshBasicMaterial({ toneMapped: false })
      const face = new THREE.Mesh(faceGeo, faceMat)
      face.position.z = 0.0365
      face.userData.k = k
      const edge = new THREE.Mesh(edgeGeo, edgeMat)
      edge.position.z = 0.036
      bill.add(coin, face, edge)
      holder.add(bill)
      spinG.add(holder)
      faces.push(face)
      nodes[k] = { k, id: tech.id, orbit: i, j, holder, bill, face, hover: 0, world: new THREE.Vector3() }
    })
    // Discipline label, shown while the orbits gather into clusters.
    const labelMat = new THREE.SpriteMaterial({ transparent: true, depthWrite: false, opacity: 0 })
    const label = new THREE.Sprite(labelMat)
    label.renderOrder = 3
    system.add(label)
    return { orbit, title: LABELS[orbit.group], tiltG, spinG, ring, ringGeo, ringMat, label, labelMat, spin: 0, glow: 0 }
  })

  const links = createConnections(linkIdx, quality, dot)
  system.add(links.group)

  // A soft shadow behind the system: depth on the light page.
  const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 6), shadowMat)
  shadow.position.set(0.25, -0.45, -3.4)
  shadow.renderOrder = -2
  root.add(shadow)

  // A light that follows the cursor across the medallions.
  const light = new THREE.PointLight('#fff1d6', 2, 0, 0)
  light.position.set(0, 0, 4)
  root.add(light)

  let pal: Palette | null = null
  function applyTheme() {
    const [r, g, b] = token('--accent')
    const accent = `#${new THREE.Color(r, g, b).getHexString()}`
    const p = palette(isDark(), accent)
    pal = p
    coinMat.color.set(p.coin)
    coinMat.roughness = p.coinRough
    edgeMat.color.set(p.dark ? accent : '#7a5a24')
    edgeMat.opacity = p.dark ? 0.85 : 0.75
    orbits.forEach((o) => {
      o.ringMat.color.set(p.ring)
      o.ringMat.opacity = p.ringOpacity
      o.labelMat.map?.dispose()
      const { tex, aspect } = labelTexture(o.title, p.dark ? '#e3c58c' : '#7a5418')
      o.labelMat.map = tex
      o.labelMat.needsUpdate = true
      o.label.scale.set(0.26 * aspect, 0.26, 1)
    })
    nodes.forEach((n) => {
      const old = n.face.material
      old.map?.dispose()
      old.map = medallionTextures(allTechs[n.k].icon, p, texSize)
      old.needsUpdate = true
    })
    core.setTheme(p)
    links.setTheme(p)
    shadowMat.opacity = p.dark ? 0.5 : 0.28
    light.intensity = p.dark ? 2.4 : 1.4
  }

  return {
    root,
    system,
    core,
    links,
    nodes,
    faces,
    orbits,
    light,
    applyTheme,
    palette: () => pal,
    dispose() {
      core.dispose()
      links.dispose()
      coinGeo.dispose()
      faceGeo.dispose()
      edgeGeo.dispose()
      coinMat.dispose()
      edgeMat.dispose()
      nodes.forEach((n) => {
        n.face.material.map?.dispose()
        n.face.material.dispose()
      })
      orbits.forEach((o) => {
        o.ringGeo.dispose()
        o.ringMat.dispose()
        o.labelMat.map?.dispose()
        o.labelMat.dispose()
      })
      shadow.geometry.dispose()
      shadowMat.dispose()
      shadowTex.dispose()
      dot.dispose()
    },
  }
}

export function Ecosystem({ quality, reduced }: { quality: Quality; reduced: boolean }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const invalidate = useThree((s) => s.invalidate)
  const scene = useMemo(() => build(quality), [quality])
  const box = useRef<WorldBox>({ visible: false, x: 0, y: 0, w: 0, h: 0 })
  const rot = useRef({ x: VIEW_TILT[0], y: VIEW_TILT[1] })
  const pointer = useRef({ x: 0, y: 0, active: false })
  const tap = useRef<{ x: number; y: number } | null>(null)
  const clock = useRef({ start: -1, time: 0, spinMul: 1 })
  const positions = useMemo(() => new Float32Array(allTechs.length * 3), [])
  const tmp = useMemo(
    () => ({
      q: new THREE.Quaternion(),
      v: new THREE.Vector3(),
      inv: new THREE.Matrix4(),
      ray: new THREE.Raycaster(),
      ndc: new THREE.Vector2(),
    }),
    [],
  )

  // Theme: materials and medallion faces follow the page's tokens.
  useEffect(() => {
    scene.applyTheme()
    const mo = new MutationObserver(() => {
      scene.applyTheme()
      invalidate()
    })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    // Wordmark medallions use the page font: redraw once it has loaded.
    document.fonts?.ready.then(() => {
      scene.applyTheme()
      invalidate()
    })
    return () => mo.disconnect()
  }, [scene, invalidate])

  // Hover needs the real pointer, including whether it is on the page at all.
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = -(e.clientY / window.innerHeight) * 2 + 1
      pointer.current.active = true
      if (reduced) invalidate()
    }
    const out = (e: PointerEvent) => {
      if (!e.relatedTarget) {
        pointer.current.active = false
        invalidate()
      }
    }
    // Touch has no hover: a tap on a medallion shows its note (tablets on the lite stage).
    const down = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') return
      tap.current = { x: (e.clientX / window.innerWidth) * 2 - 1, y: -(e.clientY / window.innerHeight) * 2 + 1 }
      invalidate()
    }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', down, { passive: true })
    document.addEventListener('pointerout', out)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', down)
      document.removeEventListener('pointerout', out)
    }
  }, [reduced, invalidate])

  useEffect(
    () => () => {
      clearFocus('pointer')
      scene.dispose()
    },
    [scene],
  )

  useFrame((state, delta) => {
    const b = worldBox(ANCHOR, camera, box.current)
    scene.root.visible = b.visible
    if (!b.visible) {
      clearFocus('pointer')
      return
    }
    const dt = Math.min(delta, 0.05)
    const c = clock.current
    if (c.start < 0) c.start = state.clock.elapsedTime
    const elapsed = reduced ? 99 : state.clock.elapsedTime - c.start
    if (!reduced) c.time += dt
    const t = c.time
    const k = reduced ? 1 : 1 - Math.exp(-dt * 3.2)

    // Scroll stages.
    const p = stage.heroProgress
    const e1 = smooth((p - 0.04) / 0.26)
    const e2 = smooth((p - 0.34) / 0.22)
    const e3 = smooth((p - 0.5) / 0.25)

    const s = Math.min(b.w / 7.8, b.h / 6.8)
    scene.root.position.set(b.x, b.y - Math.min(p, 0.7) * b.h * 0.5 - e3 * b.h * 0.15, 0)
    scene.root.scale.setScalar(s * (1 - e3 * 0.45))

    // Cursor: the system turns toward it with inertia; in the cluster stage it faces the viewer.
    const px = pointer.current.active ? pointer.current.x : 0
    const py = pointer.current.active ? pointer.current.y : 0
    const sway = reduced ? 0 : Math.sin(t * 0.17) * 0.07
    const ty = lerp(VIEW_TILT[1] + px * 0.42 + sway, px * 0.16, e1)
    const tx = lerp(VIEW_TILT[0] - py * 0.24, -py * 0.08, e1)
    rot.current.x += (tx - rot.current.x) * k
    rot.current.y += (ty - rot.current.y) * k
    scene.system.rotation.set(rot.current.x, rot.current.y, 0)
    scene.light.position.set(px * 3.2, py * 2.4 + 0.6, 3.6)

    // Focus: from the pointer (raycast below) or the keyboard list.
    const focusIdx = ecoFocus.id ? (indexOf.get(ecoFocus.id) ?? -1) : -1
    const focusOrbit = focusIdx >= 0 ? scene.nodes[focusIdx].orbit : -1
    c.spinMul += ((focusIdx >= 0 ? 0.12 : 1) - c.spinMul) * (reduced ? 1 : 1 - Math.exp(-dt * 2))

    // Core
    const build = easeOut(elapsed / 1.1)
    const coreScale = lerp(lerp(1, 0.72, e1), 1.25, e2) * (1 - e3 * 0.25)
    scene.core.group.scale.setScalar(coreScale)
    scene.core.update(t, build, e2 * (1 - e3 * 0.5))

    // Orbits
    scene.orbits.forEach((o, i) => {
      o.spin += dt * o.orbit.speed * c.spinMul
      o.spinG.rotation.z = reduced ? 0 : o.spin
      const draw = easeOut((elapsed - 0.45 - i * 0.12) / 0.9)
      o.ringGeo.setDrawRange(0, Math.ceil(161 * draw))
      const gather = e1 * (1 - e2)
      o.tiltG.position.set(o.orbit.cluster[0] * gather, o.orbit.cluster[1] * gather, 0)
      o.tiltG.rotation.set(lerp(o.orbit.incl, 0.5, e1), 0, lerp(o.orbit.azim, Math.round(o.orbit.azim / Math.PI) * Math.PI, e1), 'ZXY')
      const ringScale = lerp(lerp(1, CLUSTER_RADIUS / o.orbit.radius, e1), 0.05, e2)
      o.tiltG.scale.setScalar(ringScale)
      // Labels sit above each cluster; the lower ones step outward so they clear the core.
      const [cx, cy] = o.orbit.cluster
      const outward = cy < 0 ? Math.sign(cx) * o.label.scale.x * 0.28 : 0
      o.label.position.set((cx + outward) * gather, cy * gather + CLUSTER_RADIUS + NODE_RADIUS + 0.32, 0.4)
      o.labelMat.opacity = smooth((e1 - 0.55) / 0.45) * (1 - e2)
      o.label.visible = o.labelMat.opacity > 0.01
      o.glow += ((focusOrbit === i ? 1 : 0) - o.glow) * k
      const pal = scene.palette()
      if (pal) o.ringMat.opacity = (pal.ringOpacity + o.glow * 0.35 + e1 * 0.12) * (1 - e2)
    })

    scene.root.updateMatrixWorld(true)
    tmp.inv.copy(scene.system.matrixWorld).invert()

    // Medallions: size, hover, billboard, positions for the links.
    scene.nodes.forEach((n) => {
      const o = scene.orbits[n.orbit]
      const arrive = reduced ? 1 : backOut((elapsed - 1.0 - n.orbit * 0.1 - n.j * 0.06) / 0.6)
      const target = n.k === focusIdx ? 1 : focusIdx >= 0 && related[focusIdx].has(n.k) ? 0.4 : 0
      n.hover += (target - n.hover) * (reduced ? 1 : 1 - Math.exp(-dt * 8))
      const size = arrive * (1 + n.hover * 0.42) * (1 - e2)
      n.holder.scale.setScalar(Math.max(size, 0.0001) / o.tiltG.scale.x)
      n.holder.getWorldQuaternion(tmp.q)
      n.bill.quaternion.copy(tmp.q.invert()).multiply(camera.quaternion)
      n.bill.updateMatrixWorld(true)
      n.holder.getWorldPosition(n.world)
      tmp.v.copy(n.world).applyMatrix4(tmp.inv).toArray(positions, n.k * 3)
    })

    const reveal = easeOut((elapsed - 1.9) / 0.8) * (1 - e2)
    scene.links.update(positions, focusIdx, reveal, 1 + e1 * 1.2, t)

    // Pointer hover: raycast the medallion faces.
    if (pointer.current.active && e2 < 0.5 && elapsed > 1.6) {
      tmp.ndc.set(pointer.current.x, pointer.current.y)
      tmp.ray.setFromCamera(tmp.ndc, camera)
      const hit = tmp.ray.intersectObjects(scene.faces, false)[0]
      if (hit) setFocus(allTechs[hit.object.userData.k as number].id, 'pointer')
      else clearFocus('pointer')
    } else clearFocus('pointer')
    if (tap.current) {
      tmp.ndc.set(tap.current.x, tap.current.y)
      tap.current = null
      tmp.ray.setFromCamera(tmp.ndc, camera)
      const hit = tmp.ray.intersectObjects(scene.faces, false)[0]
      if (hit) setFocus(allTechs[hit.object.userData.k as number].id, 'touch')
      else clearFocus('touch')
    }

    // Tooltip anchor: the focused medallion's top edge, in the anchor's pixel space.
    if (focusIdx >= 0) {
      const el = anchorEl(ANCHOR)
      if (el) {
        const r = el.getBoundingClientRect()
        const n = scene.nodes[focusIdx]
        tmp.v.copy(n.world).project(camera)
        const x = ((tmp.v.x + 1) / 2) * window.innerWidth - r.left
        const y = ((1 - tmp.v.y) / 2) * window.innerHeight - r.top
        const unit = window.innerHeight / (2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360))
        placeFocus(x, y - NODE_RADIUS * s * 1.42 * unit - 6)
      }
    }
  })

  return <primitive object={scene.root} />
}
