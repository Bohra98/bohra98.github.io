import { useRef } from 'react'
import type { Project } from '../../data/types'
import { gsap, useGSAP } from '../../lib/motion/gsap'
import { media } from '../../lib/motion/tokens'

/*
 * ChapterTutor as a scroll story (desktop, motion allowed): a book's pages
 * separate, the book is sorted by kind, chapters become narrated video and
 * slides, and the real product tilts up into view. Native scroll drives it
 * through a sticky stage; nothing is pinned by script.
 *
 * Everywhere else (phones, reduced motion, no JS) it is the step list and the
 * real screenshot, with no hidden content. Product-level only: no internals.
 */

const steps = [
  { title: 'Upload a book', body: 'A textbook, a novel or a comic, as PDF, EPUB, Kindle or comic files.' },
  { title: 'Sorted by kind', body: 'Documents, novels and comics each get their own treatment.' },
  { title: 'Narrated, chapter by chapter', body: 'Every chapter becomes a narrated video, with a slide deck to download.' },
  { title: 'Ready to watch', body: 'The live product at chaptertutor.com.' },
]

const kinds = ['Documents', 'Novels', 'Comics']

export function ChapterTutorStory({ project: p }: { project: Project }) {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(`${media.motion} and ${media.desktop}`, () => {
        const q = gsap.utils.selector(root)
        gsap.set(q('[data-ct-layer]'), { autoAlpha: 0 })
        gsap.set(q('[data-ct-step]'), { '--on': 0 })
        gsap.set(q('[data-ct-step]')[0], { '--on': 1 })

        const tl = gsap.timeline({
          defaults: { ease: 'power2.inOut' },
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.8 },
        })

        // 1. A closed book, then its pages lift apart into layers.
        tl.set(q('[data-ct-layer="book"]'), { autoAlpha: 1 }, 0)
          .fromTo(
            q('[data-ct-page]'),
            { z: 0, y: 0, rotateZ: 0 },
            { z: (i) => i * 70, y: (i) => i * -26, rotateZ: (i) => (i - 2) * 1.5, duration: 1.4, stagger: 0.06 },
            0,
          )
          // 2. Pages condense into one node and branch into the three kinds of book.
          .to(q('[data-ct-layer="book"]'), { autoAlpha: 0, scale: 0.6, duration: 0.6 }, 1.6)
          .set(q('[data-ct-layer="branch"]'), { autoAlpha: 1 }, 1.7)
          .fromTo(q('[data-ct-branch]'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.8, stagger: 0.12 }, 1.7)
          .fromTo(q('[data-ct-kind]'), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.12 }, 2.1)
          // 3. Chapters become narrated video and slides.
          .to(q('[data-ct-layer="branch"]'), { autoAlpha: 0, duration: 0.5 }, 3.1)
          .set(q('[data-ct-layer="output"]'), { autoAlpha: 1 }, 3.3)
          .fromTo(q('[data-ct-output]'), { autoAlpha: 0, y: 30, rotateY: -25 }, { autoAlpha: 1, y: 0, rotateY: 0, duration: 0.8, stagger: 0.18 }, 3.3)
          .fromTo(q('[data-ct-wave]'), { scaleY: 0.15 }, { scaleY: 1, duration: 0.6, stagger: 0.03, ease: 'power1.out' }, 3.6)
          // 4. The real product tilts up from the table into a readable view.
          .to(q('[data-ct-layer="output"]'), { autoAlpha: 0, y: -40, duration: 0.5 }, 4.6)
          .fromTo(
            q('[data-ct-product]'),
            { autoAlpha: 0, rotateX: 42, scale: 0.82, y: 80 },
            { autoAlpha: 1, rotateX: 0, scale: 1, y: 0, duration: 1.3, ease: 'power3.out' },
            4.7,
          )
          .fromTo(q('[data-ct-phone]'), { autoAlpha: 0, x: 80 }, { autoAlpha: 1, x: 0, duration: 0.9, ease: 'power3.out' }, 5.3)

        // Step captions follow the scenes.
        const at = [0, 1.7, 3.3, 4.7]
        q('[data-ct-step]').forEach((el, i) => {
          if (i > 0) tl.to(q('[data-ct-step]')[i - 1], { '--on': 0, duration: 0.3 }, at[i])
          if (i > 0) tl.to(el, { '--on': 1, duration: 0.3 }, at[i])
        })
        tl.to({}, { duration: 0.6 }) // hold the final view
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <div ref={root} className="relative mt-16 lg:mt-8 lg:h-[420vh]">
      <div className="lg:sticky lg:top-0 lg:flex lg:h-[100svh] lg:items-center">
        <div className="grid w-full gap-10 lg:grid-cols-12 lg:items-center [&>*]:min-w-0">
          <ol className="space-y-6 lg:col-span-4 lg:space-y-8">
            {steps.map((s, i) => (
              <li key={s.title} data-ct-step="" className="step-focus flex gap-4">
                <span className="drawing-label mt-1 tabular-nums text-accent">{String(i + 1).padStart(2, '0')}</span>
                <span>
                  <span className="type-h3 block">{s.title}</span>
                  <span className="mt-1.5 block max-w-[34ch] leading-relaxed text-muted">{s.body}</span>
                </span>
              </li>
            ))}
          </ol>

          <figure className="relative lg:col-span-8">
            <div className="relative aspect-[16/11] [perspective:1800px]">
              {/* Scene 1: the book's pages (decorative). */}
              <div data-ct-layer="book" aria-hidden="true" className="invisible absolute inset-0 hidden place-items-center lg:grid">
                <div className="relative h-[62%] w-[42%] [transform-style:preserve-3d] [transform:rotateX(52deg)_rotateZ(-24deg)]">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      data-ct-page=""
                      className="absolute inset-0 rounded-[3px] border border-ink/15 bg-card shadow-[0_10px_30px_-12px_rgb(0_0_0/0.45)]"
                    >
                      <div className="absolute inset-x-[12%] top-[12%] h-[6%] rounded-sm bg-accent/50" />
                      <div className="absolute inset-x-[12%] bottom-[12%] top-[24%] bg-[repeating-linear-gradient(to_bottom,rgb(var(--ink)/0.16)_0_2px,transparent_2px_14px)]" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Scene 2: one book, three kinds. */}
              <div data-ct-layer="branch" aria-hidden="true" className="invisible absolute inset-0 hidden lg:block">
                <svg viewBox="0 0 800 550" className="h-full w-full">
                  <rect x="355" y="70" width="90" height="120" rx="4" className="fill-card stroke-accent" strokeWidth="1.5" />
                  <path d="M370 100h60M370 115h60M370 130h40" className="stroke-ink/30" strokeWidth="2" />
                  {[160, 400, 640].map((x) => (
                    <path
                      key={x}
                      data-ct-branch=""
                      pathLength={1}
                      strokeDasharray="1 1"
                      d={`M400 190 C400 290 ${x} 260 ${x} 370`}
                      className="fill-none stroke-accent"
                      strokeWidth="1.5"
                    />
                  ))}
                </svg>
                {kinds.map((k, i) => (
                  <div
                    key={k}
                    data-ct-kind=""
                    className="absolute top-[68%] w-[22%] -translate-x-1/2 rounded-xl border border-ink/15 bg-card px-4 py-3 text-center"
                    style={{ left: `${20 + i * 30}%` }}
                  >
                    <span className="type-h3 block text-[1.15rem]">{k}</span>
                  </div>
                ))}
              </div>

              {/* Scene 3: what comes out, drawn as outlines (not screenshots). */}
              <div data-ct-layer="output" aria-hidden="true" className="invisible absolute inset-0 hidden items-center justify-center gap-[6%] lg:flex">
                <div data-ct-output="" className="w-[46%] rounded-2xl border border-ink/20 bg-card p-4">
                  <div className="relative grid aspect-video place-items-center rounded-lg bg-ink/[0.06]">
                    <span className="grid h-12 w-12 place-items-center rounded-full bg-accent text-onAccent">
                      <svg width="16" height="16" viewBox="0 0 16 16"><path d="M4 2.5v11l9-5.5z" fill="currentColor" /></svg>
                    </span>
                    <div className="absolute inset-x-6 bottom-4 flex h-6 items-end gap-[3px]">
                      {Array.from({ length: 28 }, (_, i) => (
                        <span
                          key={i}
                          data-ct-wave=""
                          className="flex-1 origin-bottom rounded-full bg-accent/60"
                          style={{ height: `${30 + ((i * 37) % 70)}%` }}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="drawing-label mt-3 text-muted">Narrated video</p>
                </div>
                <div data-ct-output="" className="w-[30%]">
                  <div className="relative aspect-[4/3]">
                    {[2, 1, 0].map((i) => (
                      <div
                        key={i}
                        className="absolute inset-0 rounded-lg border border-ink/20 bg-card p-3"
                        style={{ transform: `translate(${i * 14}px, ${i * -14}px)` }}
                      >
                        <div className="h-2 w-1/2 rounded bg-accent/50" />
                        <div className="mt-3 h-1.5 w-4/5 rounded bg-ink/15" />
                        <div className="mt-2 h-1.5 w-3/5 rounded bg-ink/15" />
                      </div>
                    ))}
                  </div>
                  <p className="drawing-label mt-5 text-muted">Slide deck</p>
                </div>
              </div>

              {/* Scene 4: the real product. Visible by default; animated only on desktop. */}
              <div data-ct-product="" className="absolute inset-0 flex items-center [transform-origin:50%_100%]">
                <div className="frame-browser relative w-full lg:w-[86%]">
                  <div className="flex h-9 items-center gap-2 border-b border-ink/10 px-4">
                    <span className="h-2 w-2 rounded-full bg-ink/20" aria-hidden="true" />
                    <span className="drawing-label text-muted">{p.liveLabel}</span>
                  </div>
                  <img
                    src={p.desktop.src}
                    srcSet={p.desktop.srcSet}
                    sizes="(min-width: 1024px) 55vw, 100vw"
                    width={p.desktop.width}
                    height={p.desktop.height}
                    alt={p.desktop.alt}
                    loading="lazy"
                    decoding="async"
                    className="block h-auto w-full"
                  />
                </div>
                <div data-ct-phone="" className="absolute -bottom-4 right-0 hidden w-[24%] lg:block">
                  <div className="frame-phone">
                    <img src={p.mobile.src} width={p.mobile.width} height={p.mobile.height} alt={p.mobile.alt} loading="lazy" decoding="async" />
                  </div>
                </div>
              </div>
            </div>
            <figcaption className="drawing-label mt-4 text-muted">{p.desktop.caption}</figcaption>
          </figure>
        </div>
      </div>
    </div>
  )
}
