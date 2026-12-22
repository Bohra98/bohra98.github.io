import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { worldBox, type WorldBox } from './anchors'
import { isDark, stage, token } from './store'

/*
 * A silk shader drawn behind one anchored section. Domain-warped noise makes
 * the folds; a sheen term follows the cursor like light across fabric. Edges
 * fade to transparent so it melts into the page instead of sitting in a box.
 */

const vertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const fragment = /* glsl */ `
precision mediump float;
varying vec2 vUv;
uniform float uTime;
uniform vec2 uMouse;
uniform float uAspect;
uniform vec3 uBase;
uniform vec3 uFold;
uniform vec3 uSheen;
uniform float uStrength;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.02; a *= 0.5; }
  return v;
}

void main() {
  vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0) * 1.6;
  float t = uTime * 0.05;
  vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3) - t));
  vec2 r = vec2(fbm(p + 2.6 * q + vec2(1.7, 9.2) + t * 1.4), fbm(p + 2.6 * q + vec2(8.3, 2.8)));
  float f = fbm(p + 2.2 * r);
  float folds = smoothstep(0.25, 0.85, f);
  float sheen = pow(0.5 + 0.5 * sin(f * 10.0 + r.x * 5.0), 4.0);
  float light = 1.0 - smoothstep(0.0, 1.3, distance(p, uMouse * vec2(uAspect, 1.0) * 0.8));
  vec3 col = mix(uBase, uFold, folds);
  col = mix(col, uSheen, sheen * (0.25 + 0.55 * light) * uStrength);
  float edge = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.78, vUv.y)
             * smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x);
  gl_FragColor = vec4(col, edge);
}
`

type Palette = { base: string; fold: string; sheen: string; strength: number }

/** Per-section palettes. Phutri leans rose; the contact section leans champagne. */
function palette(variant: 'phutri' | 'contact'): Palette {
  const dark = isDark()
  const bg = new THREE.Color().setRGB(...token('--bg')).getStyle()
  if (variant === 'phutri')
    return dark
      ? { base: bg, fold: '#3a2328', sheen: '#b88576', strength: 0.75 }
      : { base: bg, fold: '#e8d3cc', sheen: '#fffaf5', strength: 0.9 }
  return dark
    ? { base: bg, fold: '#2f2a21', sheen: '#9c7a45', strength: 0.7 }
    : { base: bg, fold: '#e4d6bd', sheen: '#fffdf7', strength: 0.9 }
}

export function Silk({ anchor, variant, reduced }: { anchor: string; variant: 'phutri' | 'contact'; reduced: boolean }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const mesh = useRef<THREE.Mesh>(null)
  const box = useRef<WorldBox>({ visible: false, x: 0, y: 0, w: 0, h: 0 })
  const mouse = useRef(new THREE.Vector2())

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uMouse: { value: new THREE.Vector2() },
          uAspect: { value: 1 },
          uBase: { value: new THREE.Color() },
          uFold: { value: new THREE.Color() },
          uSheen: { value: new THREE.Color() },
          uStrength: { value: 1 },
        },
      }),
    [],
  )

  useEffect(() => {
    const apply = () => {
      const pal = palette(variant)
      material.uniforms.uBase.value.setStyle(pal.base)
      material.uniforms.uFold.value.set(pal.fold)
      material.uniforms.uSheen.value.set(pal.sheen)
      material.uniforms.uStrength.value = pal.strength
    }
    apply()
    const mo = new MutationObserver(apply)
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => {
      mo.disconnect()
      material.dispose()
    }
  }, [material, variant])

  useFrame((state, delta) => {
    const m = mesh.current
    if (!m) return
    const b = worldBox(anchor, camera, box.current)
    m.visible = b.visible
    if (!b.visible) return
    m.position.set(b.x, b.y, 0)
    m.scale.set(b.w, b.h, 1)
    material.uniforms.uAspect.value = b.w / Math.max(b.h, 0.001)
    if (!reduced) material.uniforms.uTime.value += Math.min(delta, 0.05)
    mouse.current.lerp(stage.pointer as unknown as THREE.Vector2, 1 - Math.exp(-delta * 2))
    material.uniforms.uMouse.value.copy(mouse.current)
    void state
  })

  return (
    <mesh ref={mesh} material={material} renderOrder={-1} visible={false}>
      <planeGeometry args={[1, 1]} />
    </mesh>
  )
}
