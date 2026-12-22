import { useState } from 'react'
import { AnimatePresence, m } from 'framer-motion'
import { contact } from '../../data/site'
import { ArrowUpRight } from '../ui/Icons'
import { MaskLines, Reveal, Rule } from '../motion/Reveal'
import { easeOut } from '../../lib/ease'

/** The sign-off, on the drafting grid so the page ends where the work began. */
export function Contact() {
  const email = contact.email
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      window.location.href = `mailto:${email}`
    }
  }

  const links = [
    { label: 'LinkedIn', value: contact.linkedinLabel, href: contact.linkedin, external: true },
    { label: 'GitHub', value: contact.githubLabel, href: contact.github, external: true },
    { label: 'Resume', value: 'View and print', href: contact.resume, external: false },
  ]

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative">
      {/* Champagne silk behind the sign-off: a CSS wash first, WebGL silk over it when available. */}
      <div
        aria-hidden="true"
        data-anchor="silk-contact"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_60%_at_75%_60%,rgb(var(--accent)/0.12),transparent_70%)]"
      />
      <div aria-hidden="true" data-grid-fade="" className="drawing-grid pointer-events-none absolute inset-0 opacity-60" />
      <Rule className="relative" />
      <div className="page-x relative pb-20 pt-24 md:pt-36">
        <h2 id="contact-title" className="type-display max-w-[22ch] text-[clamp(2.25rem,1.2rem+3.4vw,5.5rem)]">
          <MaskLines lines={[contact.heading]} />
        </h2>
        <Reveal delay={0.15}>
          <p className="lede mt-7 max-w-[52ch]">{contact.sub}</p>
        </Reveal>
        <Reveal delay={0.3}>
          <div className="mt-12 flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <a
              href={`mailto:${email}`}
              data-magnetic=""
              className="link-draw type-display pb-1 text-[clamp(1.35rem,0.85rem+2.2vw,3rem)] text-accent [overflow-wrap:anywhere]"
            >
              {email}
            </a>
            <button type="button" onClick={copy} className="btn btn-quiet min-w-[8.5rem] px-5 text-[0.95rem]">
              <AnimatePresence mode="wait" initial={false}>
                <m.span
                  key={copied ? 'copied' : 'copy'}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6, transition: { duration: 0.1 } }}
                  transition={{ duration: 0.2, ease: easeOut }}
                  className="block"
                >
                  {copied ? 'Copied' : 'Copy email'}
                </m.span>
              </AnimatePresence>
            </button>
            <span role="status" aria-live="polite" className="sr-only">
              {copied ? 'Email address copied to clipboard' : ''}
            </span>
          </div>
        </Reveal>

        <Rule className="mt-20 bg-ink/20" />
        <ul data-stagger="" className="grid sm:grid-cols-3">
          {links.map(({ label, value, href, external }) => (
            <li
              key={label}
              className="border-b border-ink/20 sm:border-b-0 sm:border-r sm:px-6 sm:first:pl-0 sm:last:border-r-0 sm:last:pr-0"
            >
              <a
                href={href}
                target={external ? '_blank' : undefined}
                rel={external ? 'noreferrer' : undefined}
                className="group flex items-center justify-between gap-4 py-6"
              >
                <span>
                  <span className="block font-semibold">{label}</span>
                  <span className="block text-sm text-muted">{value}</span>
                </span>
                {external && (
                  <>
                    <ArrowUpRight
                      width={18}
                      height={18}
                      className="text-muted transition-[transform,color] duration-ui ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
                    />
                    <span className="sr-only">(opens in a new tab)</span>
                  </>
                )}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
