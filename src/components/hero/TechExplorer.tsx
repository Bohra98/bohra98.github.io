import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { allTechs, techById } from '../../data/ecosystem'
import { SVG_VIEW, restingLayout } from '../../lib/ecosystemLayout'
import { clearFocus, ecoFocus, getFocusId, onFocusChange, onFocusMove, setFocus } from '../../lib/ecosystemFocus'

/**
 * Accessible access to the ecosystem, and its tooltip.
 *
 * Keyboard and screen readers get a real group of buttons (one tab stop, arrow
 * keys between them) carrying every note in text. The canvas is decoration.
 * The tooltip is a drawing callout: it follows the focused medallion in WebGL,
 * or points at its place in the line drawing when the stage is not running.
 */
export function TechExplorer({ stageReady }: { stageReady: boolean }) {
  const id = useSyncExternalStore(onFocusChange, getFocusId, () => null)
  const tech = id ? techById.get(id) : undefined
  const tip = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const buttons = useRef<Array<HTMLButtonElement | null>>([])
  const resting = useMemo(() => new Map(restingLayout().nodes.map((n) => [n.id, n])), [])

  // Place the callout: from the scene when it runs, else from the drawing's layout.
  useEffect(() => {
    if (!id) return
    const place = () => {
      const el = tip.current
      const box = el?.parentElement
      if (!el || !box) return
      let x: number
      let y: number
      if (stageReady && ecoFocus.placed) {
        x = ecoFocus.x
        y = ecoFocus.y
      } else {
        const n = resting.get(id)
        if (!n) return
        const W = box.clientWidth
        const H = box.clientHeight
        const s = Math.min(W / SVG_VIEW.w, H / SVG_VIEW.h)
        x = W / 2 + n.x * s
        y = H / 2 - n.y * s - 0.26 * s
      }
      const flip = x > box.clientWidth * 0.6
      el.dataset.flip = flip ? 'true' : 'false'
      el.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0) translate(${flip ? '-100%' : '0'}, -100%)`
    }
    place()
    const off = onFocusMove(place)
    window.addEventListener('resize', place)
    return () => {
      off()
      window.removeEventListener('resize', place)
    }
  }, [id, stageReady, resting])

  // A tap elsewhere closes a tapped note.
  useEffect(() => {
    if (ecoFocus.source !== 'touch') return
    const close = () => clearFocus('touch')
    const t = window.setTimeout(() => document.addEventListener('click', close, { once: true }), 0)
    return () => {
      window.clearTimeout(t)
      document.removeEventListener('click', close)
    }
  }, [id])

  const go = (i: number) => {
    const n = (i + allTechs.length) % allTechs.length
    setActive(n)
    buttons.current[n]?.focus()
  }

  return (
    <>
      <div role="group" aria-label="Technologies I work with. Use the arrow keys to move between them." className="sr-only">
        {allTechs.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              buttons.current[i] = el
            }}
            type="button"
            className="sr-only"
            tabIndex={i === active ? 0 : -1}
            onFocus={() => {
              setActive(i)
              setFocus(t.id, 'keyboard')
            }}
            onBlur={(e) => {
              if (!e.currentTarget.parentElement?.contains(e.relatedTarget as Node)) clearFocus('keyboard')
            }}
            onKeyDown={(e) => {
              const keys: Record<string, number> = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: allTechs.length - 1 }
              if (e.key in keys) {
                e.preventDefault()
                go(keys[e.key])
              } else if (e.key === 'Escape') {
                clearFocus('keyboard')
              }
            }}
          >
            {t.name}, {t.category}. {t.where}
          </button>
        ))}
      </div>

      {tech && (
        <div
          ref={tip}
          aria-hidden="true"
          data-flip="false"
          className="tech-tip pointer-events-none absolute left-0 top-0 z-10 w-max max-w-[16.5rem]"
        >
          <div key={tech.id} className="tech-tip-card rounded-[3px] border border-ink/15 bg-bg px-3.5 py-2.5 shadow-[0_14px_34px_-16px_rgb(0_0_0/0.45)]">
            <p className="drawing-label text-accent">{tech.category}</p>
            <p className="mt-1 text-[1.0625rem] font-semibold leading-tight tracking-tight text-ink">{tech.name}</p>
            <p className="mt-1 text-sm leading-snug text-muted">{tech.where}</p>
          </div>
          {/* Leader line down to the medallion, like a callout on a drawing. */}
          <span className="tech-tip-leader block h-3 w-px bg-accent" />
        </div>
      )}
    </>
  )
}
