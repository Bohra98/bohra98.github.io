import { ecosystem, techLinks, type TechGroup } from '../data/ecosystem'

/*
 * Geometry of the hero ecosystem, shared by the WebGL scene and the static SVG,
 * so both draw the same composition. Pure math: no three.js here, which keeps
 * it out of the main bundle.
 *
 * Units: the core has radius 0.7; orbits run from 1.5 to 2.9.
 */

export interface Orbit {
  group: TechGroup['id']
  radius: number
  /** How far the orbit's plane leans away from the viewer (radians); cos(incl) is its ellipse ratio. */
  incl: number
  /** On-screen angle of the ellipse's long axis (radians). Three.js: rotation (incl, 0, azim) in 'ZXY' order. */
  azim: number
  /** Spin around the orbit's own axis, radians per second. */
  speed: number
  phase: number
  /** Where the orbit gathers when the disciplines separate (stage 3), in view-plane units. */
  cluster: [number, number]
}

// Phases, angles and leans chosen by a small offline search so the resting pose
// (and the SVG drawing) keeps every medallion clear of the others and of the core.
export const ORBITS: Orbit[] = [
  { group: 'frontend', radius: 1.5, incl: 0.96, azim: 1.77, speed: 0.16, phase: 4.78, cluster: [-2.45, 1.05] },
  { group: 'backend', radius: 1.9, incl: 0.96, azim: 2.91, speed: -0.12, phase: 1.15, cluster: [2.45, 1.05] },
  { group: 'ai', radius: 2.3, incl: 1.19, azim: -0.1, speed: 0.1, phase: 0.63, cluster: [0, 2.05] },
  { group: 'data', radius: 2.62, incl: 1.1, azim: 3.18, speed: -0.085, phase: 1.84, cluster: [-1.65, -1.6] },
  { group: 'cloud', radius: 2.9, incl: 1.22, azim: 1.74, speed: 0.07, phase: 2.04, cluster: [1.65, -1.6] },
]

/** Radius of each orbit once gathered into its discipline cluster. */
export const CLUSTER_RADIUS = 0.62
/** Medallion radius. */
export const NODE_RADIUS = 0.3
export const CORE_RADIUS = 0.7

export type Vec3 = [number, number, number]

/** Rotate by Euler XYZ (three.js convention: v' = Rx · Ry · Rz · v). */
export function rotateXYZ([x, y, z]: Vec3, [ax, ay, az]: Vec3): Vec3 {
  let c = Math.cos(az)
  let s = Math.sin(az)
  ;[x, y] = [x * c - y * s, x * s + y * c]
  c = Math.cos(ay)
  s = Math.sin(ay)
  ;[x, z] = [x * c + z * s, -x * s + z * c]
  c = Math.cos(ax)
  s = Math.sin(ax)
  ;[y, z] = [y * c - z * s, y * s + z * c]
  return [x, y, z]
}

/** An orbit-plane point into system space: lean by incl (about X), then turn by azim (about Z). */
export function orbitPoint(orbit: Pick<Orbit, 'incl' | 'azim'>, [x, y, z]: Vec3): Vec3 {
  const ci = Math.cos(orbit.incl)
  const si = Math.sin(orbit.incl)
  ;[y, z] = [y * ci - z * si, y * si + z * ci]
  const ca = Math.cos(orbit.azim)
  const sa = Math.sin(orbit.azim)
  return [x * ca - y * sa, x * sa + y * ca, z]
}

/** Angle of node j on an orbit at time t (seconds). */
export function nodeAngle(orbit: Orbit, j: number, count: number, t = 0) {
  return orbit.phase + (j / count) * Math.PI * 2 + t * orbit.speed
}

/** The resting view of the whole system, used by the SVG (and as the 3D starting pose). */
export const VIEW_TILT: Vec3 = [0.2, -0.28, 0]

/** 2D projection of the resting composition, for the SVG fallback and fallback tooltip anchors. */
export function restingLayout() {
  const nodes: Array<{ id: string; group: Orbit['group']; x: number; y: number; z: number }> = []
  const rings: Array<{ group: Orbit['group']; points: Array<[number, number, number]> }> = []
  ORBITS.forEach((orbit) => {
    const g = ecosystem.find((e) => e.id === orbit.group)!
    const pts: Array<[number, number, number]> = []
    for (let k = 0; k <= 96; k++) {
      const a = (k / 96) * Math.PI * 2
      const p = rotateXYZ(orbitPoint(orbit, [Math.cos(a) * orbit.radius, Math.sin(a) * orbit.radius, 0]), VIEW_TILT)
      pts.push(p)
    }
    rings.push({ group: orbit.group, points: pts })
    g.techs.forEach((t, j) => {
      const a = nodeAngle(orbit, j, g.techs.length)
      const [x, y, z] = rotateXYZ(orbitPoint(orbit, [Math.cos(a) * orbit.radius, Math.sin(a) * orbit.radius, 0]), VIEW_TILT)
      nodes.push({ id: t.id, group: orbit.group, x, y, z })
    })
  })
  return { nodes, rings, links: techLinks }
}

/** The SVG's viewBox in layout units (5:4), sized to hold the widest orbit and its medallions. */
export const SVG_VIEW = { w: 7.5, h: 6.0 }
