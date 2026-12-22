import { useRef } from 'react'
import { earlier, experience } from '../../data/experience'
import { MaskLines, Metric, Reveal } from '../motion/Reveal'
import { gsap, ScrollTrigger, useGSAP } from '../../lib/motion/gsap'
import { media } from '../../lib/motion/tokens'

const nodeClass =
  'absolute -left-6 h-[11px] w-[11px] rounded-full border border-ink/30 bg-bg transition-[background-color,border-color,transform] duration-panel ease-out group-[.is-active]:scale-125 group-[.is-active]:border-accent group-[.is-active]:bg-accent sm:-left-12'

export function Experience() {
  const list = useRef<HTMLOListElement>(null)

  useGSAP(
    () => {
      // Highlight the role in the middle of the screen. This is state, not
      // decoration, so it runs with reduced motion too.
      gsap.utils.toArray<HTMLElement>('[data-job]').forEach((job) => {
        ScrollTrigger.create({ trigger: job, start: 'top 60%', end: 'bottom 60%', toggleClass: 'is-active' })
      })

      // The line draws down the career as you scroll through it.
      const mm = gsap.matchMedia()
      mm.add(media.motion, () => {
        gsap.fromTo(
          '[data-timeline-progress]',
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: { trigger: list.current, start: 'top 60%', end: 'bottom 60%', scrub: 0.4 },
          },
        )
      })
      return () => mm.revert()
    },
    { scope: list },
  )

  return (
    <section id="experience" aria-labelledby="experience-title" className="border-t border-ink/10 py-24 lg:py-36">
      <div className="page-x grid gap-12 lg:grid-cols-12 [&>*]:min-w-0">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <h2 id="experience-title" className="type-h2">
              <MaskLines lines={['Six years,', 'three companies.']} />
            </h2>
            <Reveal delay={0.15}>
              <p className="lede mt-5 max-w-[34ch]">
                From a WebRTC platform to insurance microservices to a micro-frontend platform. The full
                list of bullets lives on the{' '}
                <a href="/resume.html" className="text-accent underline underline-offset-4">
                  resume
                </a>
                .
              </p>
            </Reveal>
          </div>
        </div>

        <ol ref={list} className="relative pl-6 sm:pl-12 lg:col-span-8">
          {/* Track and progress line, centred on the nodes. */}
          <span aria-hidden="true" className="absolute bottom-0 left-[5px] top-2 w-px bg-ink/15" />
          <span
            aria-hidden="true"
            data-timeline-progress=""
            className="absolute bottom-0 left-[5px] top-2 w-px origin-top bg-accent/80"
          />

          {experience.map((job) => (
            <li key={job.id} data-job="" className="group relative pb-16">
              <span aria-hidden="true" className={`${nodeClass} top-[0.55rem]`} />
              <div data-reveal="">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                  <h3 className="type-h3 transition-colors duration-panel group-[.is-active]:text-accent">
                    {job.company}
                  </h3>
                  <p className="text-sm tabular-nums text-muted">
                    <time dateTime={job.start}>{job.period.split(' — ')[0]}</time> to{' '}
                    {job.end ? <time dateTime={job.end}>{job.period.split(' — ')[1]}</time> : 'now'}
                  </p>
                </div>
                <p className="mt-1 text-muted">
                  {job.role}, {job.location}
                </p>
                <p className="mt-5 max-w-[60ch] text-[1.0625rem] leading-relaxed">{job.story}</p>
              </div>
              <ul data-stagger="" data-delay="0.15" className="mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-3 [&>*]:min-w-0">
                {job.impact.map((imp) => (
                  <li key={imp.text} className="border-l border-accent/60 pl-4 [overflow-wrap:anywhere]">
                    {imp.metric && <Metric value={imp.metric} className="type-display block text-[2rem] text-ink" />}
                    <span className="mt-1 block text-[0.9375rem] leading-snug text-muted">{imp.text}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}

          <li data-job="" className="group relative">
            <span aria-hidden="true" className={`${nodeClass} top-[0.45rem]`} />
            <div data-reveal="">
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                <h3 className="text-lg font-semibold tracking-tight transition-colors duration-panel group-[.is-active]:text-accent">
                  {earlier.company}, <span className="font-normal text-muted">{earlier.role}</span>
                </h3>
                <p className="text-sm tabular-nums text-muted">
                  <time dateTime={earlier.start}>Aug 2019</time> to <time dateTime={earlier.end}>Feb 2020</time>
                </p>
              </div>
              <p className="mt-2 max-w-[60ch] text-[0.95rem] leading-relaxed text-muted">{earlier.detail}</p>
            </div>
          </li>
        </ol>
      </div>
    </section>
  )
}
