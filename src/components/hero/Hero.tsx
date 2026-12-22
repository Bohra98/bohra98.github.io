import { useRef } from 'react'
import { contact, hero } from '../../data/site'
import { projects } from '../../data/projects'
import { ArrowUpRight } from '../ui/Icons'
import { MaskLines } from '../motion/Reveal'
import { gsap, ScrollTrigger, useGSAP } from '../../lib/motion/gsap'
import { stage } from '../../three/store'
import { useStageReady } from '../../three/useStageReady'
import { cn } from '../../lib/cn'
import { EcosystemDrawing } from './EcosystemDrawing'
import { TechExplorer } from './TechExplorer'
import { dur, ease, media, stagger } from '../../lib/motion/tokens'

export function Hero() {
  const root = useRef<HTMLElement>(null)
  const stageReady = useStageReady()

  // One orchestrated entrance on load. No loader: everything is interactive at once.
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(media.motion, () => {
        // Drives the ecosystem's scroll stages (read by the WebGL stage).
        ScrollTrigger.create({
          trigger: root.current,
          start: 'top top',
          end: 'bottom top',
          onUpdate: (self) => {
            stage.heroProgress = self.progress
          },
          onLeave: () => {
            stage.heroProgress = 1
          },
        })

        const nav = document.querySelector('[data-nav-entrance]')
        const tl = gsap.timeline({ defaults: { ease: ease.out } })
        tl.from('[data-hero-grid]', { opacity: 0, duration: 1.8, ease: 'power1.out' }, 0)
          .from('[data-mask="mount"] [data-mask-line]', { yPercent: 105, duration: dur.hero, stagger: 0.11 }, 0.05)
          .from('[data-hero-rule]', { scaleX: 0, transformOrigin: '0% 50%', duration: 1.3, ease: ease.inOut }, 0.3)
          // The lede is the LCP element on phones: it starts nearly, not fully, transparent so it still counts as painted.
          .from('[data-hero-lede]', { y: 24, opacity: 0.01, duration: dur.reveal }, 0.4)
          .from('[data-hero-product]', { y: 20, opacity: 0, duration: dur.reveal, stagger: stagger.loose }, 0.8)
          .from('[data-hero-figure]', { opacity: 0, scale: 0.96, duration: 1.4, ease: ease.out }, 0.2)
          .from('[data-hero-cta] > *', { y: 16, opacity: 0, duration: 0.6, stagger: stagger.tight }, 0.6)
          .from('[data-hero-social] > *', { y: 12, opacity: 0, duration: 0.6, stagger: stagger.tight }, 0.72)
        if (nav) tl.from(nav, { y: -14, opacity: 0, duration: 0.7, clearProps: 'transform,opacity' }, 0.15)

        // A keyboard user who tabs in early never lands on something still invisible.
        const finish = () => tl.progress(1)
        const scope = root.current
        scope?.addEventListener('focusin', finish, { once: true })
        nav?.addEventListener('focusin', finish, { once: true })
        return () => {
          scope?.removeEventListener('focusin', finish)
          nav?.removeEventListener('focusin', finish)
        }
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section
      ref={root}
      id="top"
      aria-labelledby="hero-title"
      className="relative overflow-hidden pb-20 pt-24 sm:pt-28 lg:pb-28 lg:pt-32"
    >
      {/* Drafting grid, fading out toward the content so it never competes with the type. */}
      <div
        aria-hidden="true"
        data-hero-grid=""
        className="drawing-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_70%_20%,black,transparent_70%)]"
      />

      <div className="page-x relative grid gap-x-12 gap-y-10 lg:grid-cols-12 [&>*]:min-w-0">
        <h1
          id="hero-title"
          className="type-display text-[clamp(2.5rem,1rem+4.3vw,6.75rem)] lg:col-span-12"
        >
          <MaskLines lines={hero.title} trigger="mount" />
        </h1>

        {/* A dimension line under the headline: the drawing's first stroke. */}
        <div aria-hidden="true" data-hero-rule="" className="relative h-px bg-accent/70 lg:col-span-12">
          <span className="absolute -top-1.5 left-0 h-3 w-px bg-accent/70" />
          <span className="absolute -top-1.5 right-0 h-3 w-px bg-accent/70" />
        </div>

        <div className="flex flex-col lg:col-span-5">
          <p data-hero-lede="" className="lede max-w-[38ch] text-ink/85">
            {hero.lede}
          </p>

          <div data-hero-cta="" className="mt-8 flex flex-wrap items-center gap-3">
            <a href="#work" className="btn btn-primary" data-magnetic="">
              See the work
            </a>
            <a href={`mailto:${contact.email}`} className="btn btn-quiet">
              Email me
            </a>
          </div>

          <ul data-hero-social="" aria-label="Profiles" className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[0.9375rem]">
            <li>
              <a href={contact.github} className="link-draw inline-flex items-center gap-1 py-1 text-muted hover:text-ink">
                GitHub <ArrowUpRight />
              </a>
            </li>
            <li>
              <a href={contact.linkedin} className="link-draw inline-flex items-center gap-1 py-1 text-muted hover:text-ink">
                LinkedIn <ArrowUpRight />
              </a>
            </li>
            <li>
              <a href={contact.resume} className="link-draw inline-flex items-center gap-1 py-1 text-muted hover:text-ink">
                Resume
              </a>
            </li>
          </ul>

          <ul aria-label="Live products" className="mt-10 border-t border-ink/15 lg:mt-auto">
            {projects.map((p) => (
              <li key={p.id} data-hero-product="" className="border-b border-ink/15">
                <a
                  href={`#${p.id}`}
                  className="group flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-4"
                >
                  <span className="min-w-0 max-w-full [overflow-wrap:anywhere]">
                    <span className="type-wide block text-[clamp(1.35rem,1rem+1vw,1.85rem)] leading-none transition-colors duration-ui group-hover:text-accent">
                      {p.name}
                    </span>
                    <span className="mt-1.5 block text-[0.9375rem] text-muted">{p.tagline}</span>
                  </span>
                  <span className="text-sm text-muted transition-[color,transform] duration-ui group-hover:translate-x-1 group-hover:text-accent">
                    Case study
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* The technology ecosystem. The line drawing paints first; the WebGL stage draws over this box once loaded. */}
        <figure data-hero-figure="" className="relative -mx-2 lg:col-span-7 lg:mx-0">
          <div data-anchor="ecosystem" className="relative aspect-[5/4] w-full lg:aspect-[4/3]">
            <div
              className={cn(
                'absolute inset-0 transition-opacity duration-700 ease-out',
                stageReady ? 'pointer-events-none opacity-0' : 'opacity-100',
              )}
            >
              <EcosystemDrawing />
            </div>
            <TechExplorer stageReady={stageReady} />
          </div>
          <figcaption className="drawing-label mt-2 text-muted">
            Five disciplines, twenty tools I have used. Point at a symbol, or tab in and use the arrow keys.
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
