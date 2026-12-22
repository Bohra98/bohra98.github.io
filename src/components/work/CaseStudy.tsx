import type { Project } from '../../data/types'
import { ArrowUpRight } from '../ui/Icons'
import { MaskLines, Reveal, Rule, SplitChars } from '../motion/Reveal'
import { ChapterTutorStory } from './ChapterTutorStory'
import { PhutriGallery } from './PhutriGallery'

/**
 * A product chapter: the name, what it does, three facts, then the product's
 * own scroll experience. Each product has its own personality:
 * - ChapterTutor, "scan": the name rises as a line; a book becomes narrated video.
 * - Phutri, "editorial": letters rise one by one; real screens over silk.
 * Internals stay private on purpose.
 */
export function CaseStudy({ project: p }: { project: Project }) {
  const editorial = p.id === 'phutri'

  return (
    <article id={p.id} aria-labelledby={`${p.id}-title`} className="relative">
      {/* The drafting grid fades in as the chapter arrives: the hand-off from the page above. */}
      <div aria-hidden="true" data-grid-fade="" className="drawing-grid pointer-events-none absolute inset-0" />
      <Rule className="relative" />

      <div className="page-x relative pb-24 pt-24 lg:pb-32 lg:pt-32 [&>*]:min-w-0">
        <header className="grid gap-x-12 gap-y-8 lg:grid-cols-12 [&>*]:min-w-0">
          <h3
            id={`${p.id}-title`}
            className="type-wide text-[clamp(2.25rem,0.25rem+8.4vw,9rem)] [overflow-wrap:anywhere] lg:col-span-12"
          >
            {editorial ? <SplitChars text={p.name} /> : <MaskLines lines={[p.name]} />}
          </h3>
          <Reveal className="lg:col-span-6">
            <p className="type-h3 max-w-[22ch]">{p.tagline}</p>
            <p className="lede mt-5 max-w-[52ch]">{p.summary}</p>
          </Reveal>
          <div className="flex flex-col gap-6 lg:col-span-5 lg:col-start-8">
            <dl
              data-stagger=""
              data-delay="0.1"
              className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 border-t border-ink/15 pt-2 text-[0.95rem]"
            >
              {[
                ['Category', p.category],
                ['Made with', p.medium],
                ['My role', p.role],
              ].map(([k, v]) => (
                <div key={k} className="col-span-2 grid grid-cols-subgrid py-1.5">
                  <dt className="drawing-label pt-0.5 text-muted">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <Reveal delay={0.3}>
              <a href={p.liveUrl} className="btn btn-primary" data-magnetic="">
                Visit {p.liveLabel} <ArrowUpRight />
              </a>
            </Reveal>
          </div>
        </header>

        {editorial ? <PhutriGallery project={p} /> : <ChapterTutorStory project={p} />}
      </div>
    </article>
  )
}
