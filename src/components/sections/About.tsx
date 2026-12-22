import { credentials } from '../../data/experience'
import { about } from '../../data/site'
import { Reveal, Rule } from '../motion/Reveal'

export function About() {
  const awards = credentials.filter((c) => c.kind === 'Award')
  const learning = credentials.filter((c) => c.kind !== 'Award')
  return (
    <section id="about" aria-labelledby="about-title" className="border-t border-ink/10 py-24 lg:py-36">
      <div className="page-x">
        <div className="grid gap-12 lg:grid-cols-12 [&>*]:min-w-0">
          <h2 id="about-title" data-kinetic="" className="type-h2 [perspective:900px] lg:col-span-5">
            {about.heading.split(' ').map((w, i) => (
              <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                <span data-word="" className="inline-block origin-bottom will-change-transform">
                  {w}&nbsp;
                </span>
              </span>
            ))}
          </h2>
          <div className="space-y-5 text-[1.0625rem] leading-relaxed lg:col-span-6 lg:col-start-7">
            {about.paragraphs.map((para, i) => (
              <Reveal key={para.slice(0, 20)} delay={0.1 + i * 0.06}>
                <p className={i === 0 ? 'text-ink' : 'text-muted'}>{para}</p>
              </Reveal>
            ))}
          </div>
        </div>

        <h3 className="sr-only">How I work</h3>
        <ul
          data-stagger=""
          className="mt-20 grid gap-px overflow-hidden rounded-2xl bg-ink/10 sm:grid-cols-2 lg:grid-cols-4"
        >
          {about.principles.map((pr) => (
            <li key={pr.title} className="group bg-card p-6 transition-colors duration-ui hover:bg-elev sm:p-8">
              <p className="type-h3">{pr.title}</p>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">{pr.body}</p>
            </li>
          ))}
        </ul>

        <div className="mt-20 grid gap-12 md:grid-cols-2">
          <div>
            <h3 data-reveal="" className="text-xl font-semibold tracking-tight">Recognition</h3>
            <Rule className="mt-4" />
            <ul data-stagger="">
              {awards.map((c) => (
                <li key={c.title} className="border-b border-ink/15 py-4">
                  <p className="font-medium">{c.title}</p>
                  <p className="mt-0.5 text-[0.95rem] text-muted">{c.detail}</p>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 data-reveal="" data-delay="0.08" className="text-xl font-semibold tracking-tight">
              Education and certifications
            </h3>
            <Rule className="mt-4" delay={0.08} />
            <ul data-stagger="" data-delay="0.08">
              {learning.map((c) => (
                <li key={c.title} className="border-b border-ink/15 py-4">
                  <p className="font-medium">{c.title}</p>
                  <p className="mt-0.5 text-[0.95rem] text-muted">{c.detail.replace(' · ', ', ').replace(' — ', ' to ')}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
