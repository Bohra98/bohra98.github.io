import { useRef } from 'react'
import type { Project } from '../../data/types'
import { cn } from '../../lib/cn'
import { gsap, useGSAP } from '../../lib/motion/gsap'
import { media } from '../../lib/motion/tokens'

/*
 * Phutri as an editorial gallery. On desktop the stage stays in view while the
 * three surfaces (stylist chat, AI Visualization, Your Wardrobe) replace each
 * other through a liquid mask that rises from the bottom, over a silk shader.
 * The screens are the real app, captured with a demo account, in the visitor's
 * theme. Phones and reduced motion get the same three screens stacked.
 */

const themes = ['light', 'dark'] as const

export function PhutriGallery({ project: p }: { project: Project }) {
  const root = useRef<HTMLDivElement>(null)
  const surfaces = p.features.filter((f) => f.shots)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(`${media.motion} and ${media.desktop}`, () => {
        const q = gsap.utils.selector(root)
        const desk = q('[data-ph-desk]')
        const phone = q('[data-ph-phone]')
        const items = q('[data-ph-item]')
        const bars = q('[data-ph-bar]')
        const hidden = 'ellipse(0% 0% at 50% 100%)'
        const shown = 'ellipse(160% 160% at 50% 100%)'
        // Without motion the first surface sits on top; with it, later ones stack above and unmask.
        gsap.set(desk, { zIndex: (i) => i })
        gsap.set(phone, { zIndex: (i) => i })
        gsap.set(desk.slice(1), { clipPath: hidden })
        gsap.set(phone.slice(1), { clipPath: 'inset(100% 0% 0% 0%)' })
        gsap.set(items.slice(1), { '--on': 0 })
        gsap.set(bars, { scaleX: 0, transformOrigin: '0% 50%' })

        const tl = gsap.timeline({
          defaults: { ease: 'power2.inOut' },
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.8 },
        })
        surfaces.forEach((_, i) => {
          const t = i * 2
          tl.to(bars[i], { scaleX: 1, duration: 2, ease: 'none' }, t)
          if (i === 0) return
          tl.to(desk[i], { clipPath: shown, duration: 1.1 }, t)
            .fromTo(desk[i].querySelectorAll('img'), { scale: 1.08 }, { scale: 1, duration: 1.4, ease: 'expo.out' }, t)
            .to(phone[i], { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'power3.inOut' }, t + 0.25)
            .to(items[i - 1], { '--on': 0, duration: 0.3 }, t)
            .to(items[i], { '--on': 1, duration: 0.3 }, t)
        })
        tl.to({}, { duration: 0.5 })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <div ref={root} className="relative mt-16 lg:mt-8 lg:h-[380vh]">
      <div className="lg:sticky lg:top-0 lg:flex lg:h-[100svh] lg:items-center">
        {/* Silk backdrop: a soft CSS wash first, the WebGL silk draws over it when available. */}
        <div
          data-anchor="silk-phutri"
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-[6vw] inset-y-0 -z-10 bg-[radial-gradient(60%_50%_at_70%_55%,rgb(184_133_118/0.16),transparent_70%)]"
        />

        <div className="grid w-full gap-10 lg:grid-cols-12 lg:items-center [&>*]:min-w-0">
          <ul className="space-y-8 lg:col-span-4">
            {surfaces.map((f) => (
              <li key={f.id} data-ph-item="" className="step-focus">
                <p className="type-h3 italic [font-stretch:110%]">{f.label}</p>
                <p className="mt-2 max-w-[34ch] leading-relaxed text-muted">{f.body}</p>
                <div className="mt-4 hidden h-px w-full bg-ink/15 lg:block">
                  <div data-ph-bar="" className="h-px w-full bg-accent" />
                </div>
                {/* Phones and no-motion: each surface shows its own screen inline. */}
                <div className="mt-5 lg:hidden">
                  <Frame f={f} index={0} label={p.liveLabel} />
                </div>
              </li>
            ))}
          </ul>

          <figure className="relative hidden lg:col-span-8 lg:block">
            <div className="frame-browser relative w-[86%]">
              <div className="flex h-9 items-center gap-2 border-b border-ink/10 px-4">
                <span className="h-2 w-2 rounded-full bg-ink/20" aria-hidden="true" />
                <span className="drawing-label text-muted">{p.liveLabel}</span>
              </div>
              <div className="relative aspect-[16/10]">
                {surfaces.map((f, i) => (
                  <div key={f.id} data-ph-desk="" className="absolute inset-0 overflow-hidden" style={{ zIndex: surfaces.length - i }}>
                    {themes.map((t) => (
                      <img
                        key={t}
                        src={f.shots!.desktop[t].src}
                        srcSet={f.shots!.desktop[t].srcSet}
                        sizes="55vw"
                        width={1600}
                        height={1000}
                        alt={i === 0 ? f.shots!.alt : ''}
                        aria-hidden={i === 0 ? undefined : true}
                        loading="lazy"
                        decoding="async"
                        className={cn('absolute inset-0 h-full w-full object-cover object-top', `only-${t}`)}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
            <div className="absolute -bottom-10 right-0 w-[22%]">
              <div className="frame-phone relative aspect-[440/952]">
                {surfaces.map((f, i) => (
                  <div key={f.id} data-ph-phone="" className="absolute inset-0 overflow-hidden" style={{ zIndex: surfaces.length - i }}>
                    {themes.map((t) => (
                      <img
                        key={t}
                        src={f.shots!.mobile[t]}
                        width={440}
                        height={952}
                        alt=""
                        aria-hidden="true"
                        loading="lazy"
                        decoding="async"
                        className={cn('absolute inset-0 h-full w-full object-cover object-top', `only-${t}`)}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
            <figcaption className="drawing-label mt-16 text-muted">{p.desktop.caption}</figcaption>
          </figure>
        </div>
      </div>
    </div>
  )
}

/** One surface in a browser frame, used where the gallery is stacked. */
function Frame({ f, label }: { f: Project['features'][number]; index: number; label: string }) {
  return (
    <div className="frame-browser">
      <div className="flex h-8 items-center gap-2 border-b border-ink/10 px-3">
        <span className="h-1.5 w-1.5 rounded-full bg-ink/20" aria-hidden="true" />
        <span className="drawing-label text-[0.6875rem] text-muted">{label}</span>
      </div>
      {themes.map((t) => (
        <img
          key={t}
          src={f.shots!.desktop[t].src}
          srcSet={f.shots!.desktop[t].srcSet}
          sizes="100vw"
          width={1600}
          height={1000}
          alt={f.shots!.alt}
          loading="lazy"
          decoding="async"
          className={cn('block h-auto w-full', `only-${t}`)}
        />
      ))}
    </div>
  )
}
