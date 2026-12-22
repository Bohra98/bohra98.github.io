import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { detectQuality, type Quality } from './store'

const Stage = lazy(() => import('./Stage'))

/**
 * Loads the WebGL stage after first interaction (or a long idle), so three.js
 * never competes with the hero text for first paint or the initial idle window. Devices without WebGL, with
 * Save-Data on, or with very little memory keep the static drawings instead.
 */
export function StageHost() {
  const [quality, setQuality] = useState<Quality | null>(null)
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [lost, setLost] = useState(false)
  const onLost = useCallback(() => setLost(true), [])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReduced(mq.matches)
    mq.addEventListener?.('change', onChange)

    // Boot three.js on the first sign of a person (pointer, wheel, scroll, key,
    // touch), or after 8 s of idle. Until then the static drawing stands in, so
    // the WebGL compile never lands inside first paint or the initial idle window.
    const events = ['pointermove', 'pointerdown', 'wheel', 'scroll', 'keydown', 'touchstart'] as const
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }
    let started = false
    let timer = 0
    const start = () => {
      if (started) return
      started = true
      events.forEach((e) => window.removeEventListener(e, start))
      window.clearTimeout(timer)
      const go = () => setQuality(detectQuality())
      if (w.requestIdleCallback) w.requestIdleCallback(go, { timeout: 600 })
      else window.setTimeout(go, 50)
    }
    const arm = () => {
      events.forEach((e) => window.addEventListener(e, start, { once: true, passive: true }))
      timer = window.setTimeout(start, 8000)
    }
    if (document.readyState === 'complete') arm()
    else window.addEventListener('load', arm, { once: true })
    return () => {
      mq.removeEventListener?.('change', onChange)
      window.removeEventListener('load', arm)
      events.forEach((e) => window.removeEventListener(e, start))
      window.clearTimeout(timer)
    }
  }, [])

  if (!quality || lost) return null
  return (
    <Suspense fallback={null}>
      <Stage quality={quality} reduced={reduced} onLost={onLost} />
    </Suspense>
  )
}
