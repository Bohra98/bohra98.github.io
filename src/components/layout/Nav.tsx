import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, m } from 'framer-motion'
import { contact, nav, profile } from '../../data/site'
import { useActiveSection } from '../../hooks/useActiveSection'
import { cn } from '../../lib/cn'
import { ThemeToggle } from '../ui/ThemeToggle'

const ids = nav.map((item) => item.id)
const ease = [0.23, 1, 0.32, 1] as const

export function Nav() {
  const active = useActiveSection(ids)
  const [open, setOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const firstLink = useRef<HTMLAnchorElement>(null)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    firstLink.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        menuButton.current?.focus()
      }
    }
    const onResize = () => window.innerWidth >= 768 && setOpen(false)
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
    }
  }, [open])

  return (
    <>
      {/* Clear over the hero; a translucent bar with a hairline once the page moves. */}
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-panel ease-out',
          scrolled || open ? 'border-ink/10 bg-bg/75 backdrop-blur-xl backdrop-saturate-150' : 'border-transparent',
        )}
      >
        <nav aria-label="Primary" data-nav-entrance="" className="page-x flex h-14 items-center justify-between gap-6">
          <a href="#top" className="text-[0.9375rem] font-semibold tracking-tight [font-stretch:112%]">
            {profile.name}
            <span className="sr-only">, back to top</span>
          </a>

          <div className="flex items-center gap-1">
            <ul className="hidden items-center gap-1 md:flex">
              {nav.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={active === item.id ? 'location' : undefined}
                    className={cn(
                      'relative block px-3 py-2 text-sm transition-colors duration-ui',
                      active === item.id ? 'text-ink' : 'text-muted hover:text-ink',
                    )}
                  >
                    {item.label}
                    {active === item.id && (
                      <m.span
                        layoutId="nav-active"
                        aria-hidden="true"
                        className="absolute inset-x-3 -bottom-px h-[2px] rounded-full bg-accent"
                        transition={{ duration: 0.35, ease }}
                      />
                    )}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={contact.resume}
                  className="ml-3 inline-flex h-8 items-center rounded-full px-4 text-sm font-medium text-ink ring-1 ring-inset ring-ink/25 transition-[background-color,transform] duration-ui ease-out hover:bg-ink/[0.06] active:scale-[0.97]"
                >
                  Resume
                </a>
              </li>
            </ul>

            <ThemeToggle />

            <button
              ref={menuButton}
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              className="grid h-10 w-10 place-items-center md:hidden"
            >
              <span className="relative block h-2.5 w-4" aria-hidden="true">
                <span
                  className={cn(
                    'absolute left-0 top-0 h-[1.5px] w-4 bg-ink transition-transform duration-ui ease-out',
                    open && 'translate-y-[4.5px] rotate-45',
                  )}
                />
                <span
                  className={cn(
                    'absolute bottom-0 left-0 h-[1.5px] w-4 bg-ink transition-transform duration-ui ease-out',
                    open && '-translate-y-[4.5px] -rotate-45',
                  )}
                />
              </span>
            </button>
          </div>
        </nav>
      </header>

      {/* Outside <header>: its backdrop-filter would become the containing block for this fixed panel. */}
      <AnimatePresence>
        {open && (
          <m.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            transition={{ duration: 0.24, ease }}
            className="fixed inset-x-0 bottom-0 top-14 z-40 overflow-y-auto bg-bg md:hidden"
          >
            <ul className="page-x flex flex-col pt-6">
              {nav.map((item, i) => (
                <li key={item.id}>
                  <a
                    ref={i === 0 ? firstLink : undefined}
                    href={`#${item.id}`}
                    onClick={() => setOpen(false)}
                    className="type-display block py-3 text-[2rem]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
              <li className="pt-6">
                <a href={contact.resume} className="btn btn-primary" onClick={() => setOpen(false)}>
                  Resume
                </a>
              </li>
            </ul>
          </m.div>
        )}
      </AnimatePresence>
    </>
  )
}
