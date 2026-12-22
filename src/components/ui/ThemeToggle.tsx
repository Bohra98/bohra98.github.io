import type { MouseEvent } from 'react'
import { flushSync } from 'react-dom'
import { useTheme } from '../../hooks/useTheme'

type DocWithVT = Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } }

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'

  // The new theme spills out from the button as a growing circle. Falls back to
  // an instant switch without View Transitions or with reduced motion.
  const onClick = (e: MouseEvent<HTMLButtonElement>) => {
    const doc = document as DocWithVT
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!doc.startViewTransition || reduce) {
      toggleTheme()
      return
    }
    const r = e.currentTarget.getBoundingClientRect()
    const x = r.left + r.width / 2
    const y = r.top + r.height / 2
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    const next = isDark ? 'light' : 'dark'
    const vt = doc.startViewTransition(() => {
      document.documentElement.setAttribute('data-theme', next)
      flushSync(() => toggleTheme())
    })
    vt.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(0.77, 0, 0.175, 1)', pseudoElement: '::view-transition-new(root)' },
      )
    })
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Light theme' : 'Dark theme'}
      className="grid h-10 w-10 place-items-center rounded-full text-ink/80 transition-[color,transform] duration-ui ease-out hover:text-ink active:scale-[0.94]"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        aria-hidden="true"
      >
        {isDark ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4" />
          </>
        ) : (
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
        )}
      </svg>
    </button>
  )
}
