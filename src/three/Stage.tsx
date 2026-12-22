import { useEffect } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { Ecosystem } from './ecosystem/Ecosystem'
import { Silk } from './Silk'
import { anchorEl } from './anchors'
import { setStageReady, stage, type Quality } from './store'

const ANCHORS = ['ecosystem', 'silk-phutri', 'silk-contact']

/**
 * Drives rendering on demand: frames are requested only while an anchored scene
 * is on screen and the tab is visible. With reduced motion, frames follow
 * scroll and resize only, so nothing moves on its own.
 */
function Director({ reduced, onLost }: { reduced: boolean; onLost: () => void }) {
  const { gl, invalidate, scene } = useThree()

  // Physically based reflections from a procedural room, generated once.
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = env
    pmrem.dispose()
    return () => {
      scene.environment = null
      env.dispose()
    }
  }, [gl, scene])

  useEffect(() => {
    let visible = new Set<string>()
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const name = (e.target as HTMLElement).dataset.anchor!
          if (e.isIntersecting) visible.add(name)
          else visible.delete(name)
        })
        invalidate()
      },
      { rootMargin: '80px 0px' },
    )
    const observe = () => ANCHORS.forEach((n) => { const el = anchorEl(n); if (el) io.observe(el) })
    observe()

    let raf = 0
    const loop = () => {
      if (visible.size && !document.hidden) invalidate()
      raf = requestAnimationFrame(loop)
    }
    if (!reduced) raf = requestAnimationFrame(loop)

    const onScroll = () => invalidate()
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      stage.pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      stage.pointer.y = -(e.clientY / window.innerHeight) * 2 + 1
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    window.addEventListener('pointermove', onPointer, { passive: true })

    const canvas = gl.domElement
    const lost = (e: Event) => {
      e.preventDefault()
      onLost()
    }
    canvas.addEventListener('webglcontextlost', lost)

    // First frame drawn: let the DOM drawings fade out.
    const ready = requestAnimationFrame(() => requestAnimationFrame(() => setStageReady(true)))

    return () => {
      cancelAnimationFrame(raf)
      cancelAnimationFrame(ready)
      io.disconnect()
      visible = new Set()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('pointermove', onPointer)
      canvas.removeEventListener('webglcontextlost', lost)
      setStageReady(false)
    }
  }, [gl, invalidate, reduced, onLost])

  return null
}

export default function Stage({ quality, reduced, onLost }: { quality: Quality; reduced: boolean; onLost: () => void }) {
  return (
    <Canvas
      aria-hidden="true"
      frameloop="demand"
      dpr={quality === 'high' ? [1, 1.75] : [1, 1.25]}
      performance={{ min: 0.5 }}
      camera={{ fov: 30, near: 0.1, far: 100, position: [0, 0, 12] }}
      gl={{ antialias: quality === 'high', alpha: true, powerPreference: 'high-performance' }}
      style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0)
        gl.toneMapping = THREE.ACESFilmicToneMapping
      }}
    >
      <ambientLight intensity={0.25} />
      <directionalLight position={[4, 6, 5]} intensity={1.6} color="#fff3df" />
      <directionalLight position={[-6, 2, -4]} intensity={0.8} color="#d9c6a5" />
      <Director reduced={reduced} onLost={onLost} />
      <Ecosystem quality={quality} reduced={reduced} />
      <Silk anchor="silk-phutri" variant="phutri" reduced={reduced} />
      <Silk anchor="silk-contact" variant="contact" reduced={reduced} />
    </Canvas>
  )
}
