import { chaptertutor, phutri } from '../../data/projects'
import { CaseStudy } from '../work/CaseStudy'
import { MaskLines, Reveal } from '../motion/Reveal'

export function Work() {
  return (
    <section id="work" aria-labelledby="work-title">
      <div className="page-x grid gap-8 pb-16 pt-16 md:pb-24 lg:grid-cols-12">
        <h2 id="work-title" className="type-h2 lg:col-span-7">
          <MaskLines lines={['Two products,', 'designed, built', 'and run by me.']} />
        </h2>
        <Reveal delay={0.15} className="lg:col-span-4 lg:col-start-9 lg:pt-3">
          <p className="lede">
            Both are live, and both are mine end to end: product, design, frontend, backend and
            infrastructure.
          </p>
        </Reveal>
      </div>

      <CaseStudy project={chaptertutor} />
      <CaseStudy project={phutri} />
    </section>
  )
}
