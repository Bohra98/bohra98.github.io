import { contact, hero, profile } from '../data/site'
import { credentials, earlier, experience } from '../data/experience'
import { projects } from '../data/projects'
import { skills } from '../data/skills'

/** Print-ready resume generated from the same data as the site, so the two never drift. */
export function Resume() {
  return (
    <div className="min-h-screen bg-bg print:bg-white print:text-black">
      <div className="mx-auto flex max-w-[52rem] items-center justify-between px-6 pt-6 print:hidden">
        <a href="/" className="text-sm text-muted transition-colors hover:text-ink">
          ← Back to portfolio
        </a>
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-bg transition-colors hover:bg-accent hover:text-onAccent"
        >
          Print / Save as PDF
        </button>
      </div>

      <main className="mx-auto max-w-[52rem] px-6 py-10 text-[0.95rem] leading-relaxed print:max-w-none print:px-0 print:py-0 print:text-[10pt]">
        <header className="border-b border-ink/15 pb-6 print:border-black/30">
          <h1 className="font-display text-5xl leading-none print:text-[28pt]">{profile.name}</h1>
          <p className="mt-2 text-lg print:text-[12pt]">{hero.eyebrow}</p>
          <p className="mt-3 text-sm text-muted print:text-black/70">
            {profile.location} ·{' '}
            <a className="underline-offset-2 hover:underline" href={`mailto:${contact.email}`}>
              {contact.email}
            </a>{' '}
            ·{' '}
            <a className="underline-offset-2 hover:underline" href={contact.linkedin}>
              linkedin.com/{contact.linkedinLabel}
            </a>{' '}
            ·{' '}
            <a className="underline-offset-2 hover:underline" href={contact.github}>
              github.com/{contact.githubLabel}
            </a>{' '}
            · bohra98.github.io
          </p>
        </header>

        <section className="mt-6" aria-labelledby="r-summary">
          <h2 id="r-summary" className="eyebrow mb-2 print:text-black">
            Summary
          </h2>
          <p>{hero.intro}</p>
        </section>

        <section className="mt-6" aria-labelledby="r-exp">
          <h2 id="r-exp" className="eyebrow mb-3 print:text-black">
            Experience
          </h2>
          <div className="flex flex-col gap-5">
            {experience.map((job) => (
              <article key={job.id} className="break-inside-avoid">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <h3 className="font-medium">
                    {job.role} · {job.company}
                  </h3>
                  <p className="font-mono text-xs text-muted print:text-black/70">
                    {job.period} · {job.location}
                  </p>
                </div>
                <ul className="mt-1.5 list-disc pl-5 marker:text-muted">
                  {job.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </article>
            ))}
            <article className="break-inside-avoid">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <h3 className="font-medium">
                  {earlier.role} · {earlier.company}
                </h3>
                <p className="font-mono text-xs text-muted print:text-black/70">{earlier.period}</p>
              </div>
              <p className="mt-1">{earlier.detail}</p>
            </article>
          </div>
        </section>

        <section className="mt-6" aria-labelledby="r-proj">
          <h2 id="r-proj" className="eyebrow mb-3 print:text-black">
            Products (independent)
          </h2>
          <div className="flex flex-col gap-4">
            {projects.map((p) => (
              <article key={p.id} className="break-inside-avoid">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <h3 className="font-medium">
                    {p.name} · {p.category}
                  </h3>
                  <p className="font-mono text-xs text-muted print:text-black/70">
                    {p.liveLabel} · {p.statusLine}
                  </p>
                </div>
                <p className="mt-1">{p.summary}</p>
                <ul className="mt-1.5 list-disc pl-5 marker:text-muted">
                  {p.features.map((f) => (
                    <li key={f.id}>
                      <span className="font-medium">{f.label}.</span> {f.body}
                    </li>
                  ))}
                </ul>
                <p className="mt-1 text-sm text-muted print:text-black/70">{p.stack.join(' · ')}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-6 break-inside-avoid" aria-labelledby="r-skills">
          <h2 id="r-skills" className="eyebrow mb-3 print:text-black">
            Skills
          </h2>
          <dl className="grid gap-1.5">
            {skills.map((g) => (
              <div key={g.id} className="grid gap-x-4 sm:grid-cols-[13rem_1fr]">
                <dt className="font-medium">{g.title}</dt>
                <dd className="text-muted print:text-black/80">{g.items.join(', ')}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mt-6 break-inside-avoid" aria-labelledby="r-cred">
          <h2 id="r-cred" className="eyebrow mb-3 print:text-black">
            Recognition, certifications & education
          </h2>
          <ul className="grid gap-1">
            {credentials.map((c) => (
              <li key={c.title}>
                <span className="font-medium">{c.title}</span>{' '}
                <span className="text-muted print:text-black/70">· {c.detail}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  )
}
