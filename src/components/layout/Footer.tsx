import { contact, profile } from '../../data/site'
import { useClock } from '../../hooks/useClock'

export function Footer() {
  const time = useClock(profile.timeZone)

  return (
    <footer className="relative z-[1]">
      <div className="page-x">
        <div data-reveal="" className="flex flex-col gap-4 border-t border-ink/15 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {new Date().getFullYear()} {profile.name}, {profile.location}.{' '}
          <span className="tabular-nums" aria-label={`Local time in Bengaluru: ${time}`}>
            {time} IST
          </span>
        </p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          <li>
            <a className="transition-colors duration-ui hover:text-ink" href={contact.github} target="_blank" rel="noreferrer">
              GitHub
            </a>
          </li>
          <li>
            <a className="transition-colors duration-ui hover:text-ink" href={contact.linkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
          </li>
          <li>
            <a className="transition-colors duration-ui hover:text-ink" href="#top">
              Back to top
            </a>
          </li>
        </ul>
        </div>
      </div>
    </footer>
  )
}
