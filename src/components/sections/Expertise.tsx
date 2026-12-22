import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { skills } from '../../data/skills'
import { cn } from '../../lib/cn'
import { MaskLines, Reveal } from '../motion/Reveal'
import { gsap, useGSAP } from '../../lib/motion/gsap'
import { media, start } from '../../lib/motion/tokens'

const places = [
  { id: 'coforge', label: 'Coforge' },
  { id: 'tridhya', label: 'Tridhya' },
  { id: 'epistic', label: 'Epistic' },
  { id: 'chaptertutor', label: 'ChapterTutor' },
  { id: 'phutri', label: 'Phutri' },
] as const

// Graph geometry: disciplines on an outer ring, the places they ran on an inner ring.
const C = 300
const R_OUT = 228
const R_IN = 104
const polar = (r: number, i: number, n: number, offset = -90) => {
  const a = ((offset + (360 / n) * i) * Math.PI) / 180
  return { x: C + r * Math.cos(a), y: C + r * Math.sin(a) }
}
const outer = skills.map((_, i) => polar(R_OUT, i, skills.length))
const inner = places.map((_, i) => polar(R_IN, i, places.length, -54))
const SHORT: Record<string, string> = {
  frontend: 'Frontend',
  backend: 'Backend',
  ai: 'AI',
  cloud: 'Cloud',
  quality: 'Quality',
  architecture: 'Architecture',
}
const shortTitle = (id: string, title: string) => SHORT[id] ?? title

/**
 * Engineering DNA: six disciplines wired to the five places I used them in
 * production. The buttons are the interface (tabs with arrow-key support); the
 * SVG is an illustration of the same data and also responds to the pointer.
 */
export function Expertise() {
  const [active, setActive] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const uid = useId()
  const s = skills[active]

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(media.motion, () => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start, once: true } })
        tl.from('[data-dna-ring]', { scale: 0.85, opacity: 0, transformOrigin: '50% 50%', duration: 1.2, ease: 'power3.out' })
          .fromTo('[data-dna-edge]', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.1, stagger: 0.015, ease: 'power2.inOut', clearProps: 'strokeDashoffset' }, 0.15)
          .from('[data-dna-node]', { scale: 0, transformOrigin: 'center', transformBox: 'fill-box', duration: 0.5, stagger: 0.04, ease: 'power3.out', clearProps: 'transform' }, 0.3)
          .from('[data-dna-label]', { opacity: 0, duration: 0.6, stagger: 0.03, clearProps: 'opacity' }, 0.6)
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  const onKey = (e: KeyboardEvent) => {
    const n = skills.length
    const next =
      e.key === 'ArrowRight' || e.key === 'ArrowDown'
        ? (active + 1) % n
        : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
          ? (active - 1 + n) % n
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? n - 1
              : -1
    if (next < 0) return
    e.preventDefault()
    setActive(next)
    tabRefs.current[next]?.focus()
  }

  return (
    <section id="expertise" aria-labelledby="expertise-title" className="py-24 lg:py-36">
      <div className="page-x">
        <div className="grid gap-8 lg:grid-cols-12">
          <h2 id="expertise-title" className="type-h2 lg:col-span-6">
            <MaskLines lines={['What I bring,', 'and where it ran.']} />
          </h2>
          <Reveal delay={0.15} className="lg:col-span-5 lg:col-start-8 lg:pt-3">
            <p className="lede">
              Six disciplines, wired to the places I used them in production. Pick one to trace it.
            </p>
          </Reveal>
        </div>

        <div ref={root} className="mt-14 grid items-center gap-10 lg:grid-cols-12 *:min-w-0">
          {/* The illustration. */}
          <div className="relative mx-auto w-full max-w-136 lg:col-span-7 lg:max-w-none">
            <svg viewBox="-70 -10 740 620" className="h-auto w-full" aria-hidden="true">
              <g data-dna-ring="">
                <circle cx={C} cy={C} r={R_OUT} className="fill-none stroke-ink/10" strokeDasharray="2 6" />
                <circle cx={C} cy={C} r={R_IN} className="fill-none stroke-ink/10" />
                <circle cx={C} cy={C} r={R_IN - 46} className="fill-accent/4 stroke-ink/6" />
              </g>
              {skills.map((g, i) =>
                places.map((pl, j) => {
                  if (!g.usedAt.includes(pl.id)) return null
                  const a = outer[i]
                  const b = inner[j]
                  const cx = C + (a.x + b.x - 2 * C) * 0.25
                  const cy = C + (a.y + b.y - 2 * C) * 0.25
                  const on = i === active
                  return (
                    <path
                      key={`${g.id}-${pl.id}`}
                      data-dna-edge=""
                      pathLength={1}
                      d={`M${a.x} ${a.y} Q${cx} ${cy} ${b.x} ${b.y}`}
                      className={cn(
                        'fill-none transition-[stroke,stroke-width,opacity] duration-panel',
                        on ? 'dna-flow stroke-accent opacity-100' : 'stroke-ink/25 opacity-60',
                      )}
                      strokeWidth={on ? 1.75 : 1}
                      strokeDasharray="1 1"
                    />
                  )
                }),
              )}
              {places.map((pl, j) => {
                const p = inner[j]
                const lit = s.usedAt.includes(pl.id)
                return (
                  <g key={pl.id}>
                    <circle
                      data-dna-node=""
                      cx={p.x}
                      cy={p.y}
                      r={lit ? 7 : 5}
                      className={cn('transition-all duration-panel', lit ? 'fill-accent' : 'fill-bg stroke-ink/30')}
                    />
                    <text
                      data-dna-label=""
                      x={p.x}
                      y={p.y + (p.y > C ? 24 : -16)}
                      textAnchor="middle"
                      className={cn('font-mono text-[12px] transition-colors duration-panel', lit ? 'fill-ink' : 'fill-muted')}
                    >
                      {pl.label}
                    </text>
                  </g>
                )
              })}
              {skills.map((g, i) => {
                const p = outer[i]
                const on = i === active
                const side = p.x > C + 10 ? 'start' : p.x < C - 10 ? 'end' : 'middle'
                const dx = side === 'start' ? 18 : side === 'end' ? -18 : 0
                const dy = side === 'middle' ? (p.y < C ? -20 : 30) : 5
                return (
                  <g
                    key={g.id}
                    className="cursor-pointer"
                    onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)}
                    onClick={() => setActive(i)}
                  >
                    <circle cx={p.x} cy={p.y} r={22} className="fill-transparent" />
                    <circle
                      data-dna-node=""
                      cx={p.x}
                      cy={p.y}
                      r={on ? 10 : 7}
                      className={cn('transition-all duration-panel', on ? 'fill-accent stroke-accent' : 'fill-card stroke-ink/40')}
                      strokeWidth={1.5}
                    />
                    {on && <circle cx={p.x} cy={p.y} r={18} className="dna-halo fill-none stroke-accent/50" />}
                    <text
                      data-dna-label=""
                      x={p.x + dx}
                      y={p.y + dy}
                      textAnchor={side}
                      className={cn('text-[17px] font-semibold transition-colors duration-panel', on ? 'fill-ink' : 'fill-muted')}
                    >
                      {shortTitle(g.id, g.title)}
                    </text>
                  </g>
                )
              })}
            </svg>
          </div>

          {/* The interface: tabs and the selected discipline in plain HTML. */}
          <div className="lg:col-span-5">
            <div role="tablist" aria-label="Disciplines" className="flex flex-wrap gap-2" onKeyDown={onKey}>
              {skills.map((g, i) => (
                <button
                  key={g.id}
                  ref={(el) => {
                    tabRefs.current[i] = el
                  }}
                  role="tab"
                  type="button"
                  id={`${uid}-tab-${g.id}`}
                  aria-selected={i === active}
                  aria-controls={`${uid}-panel`}
                  tabIndex={i === active ? 0 : -1}
                  onClick={() => setActive(i)}
                  className={cn(
                    'rounded-full px-4 py-2 text-sm transition-colors duration-ui',
                    i === active ? 'bg-ink text-bg' : 'text-muted ring-1 ring-inset ring-ink/20 hover:text-ink hover:ring-ink/40',
                  )}
                >
                  {shortTitle(g.id, g.title)}
                </button>
              ))}
            </div>

            <div
              role="tabpanel"
              id={`${uid}-panel`}
              aria-labelledby={`${uid}-tab-${s.id}`}
              className="mt-8 border-t rule pt-6"
            >
              <h3 key={s.id} className="type-h3 dna-in">
                {s.title}
              </h3>
              <p className="mt-3 leading-relaxed text-muted">{s.note}</p>
              <p className="drawing-label mt-6 text-muted">Tools and patterns</p>
              <p className="mt-2 leading-relaxed">{s.items.join(', ')}</p>
              <p className="drawing-label mt-6 text-muted">Used in production at</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {places
                  .filter((pl) => s.usedAt.includes(pl.id))
                  .map((pl) => (
                    <li key={pl.id} className="rounded-full bg-accent/15 px-3 py-1 text-sm text-ink">
                      {pl.label}
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
