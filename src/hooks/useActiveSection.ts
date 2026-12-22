import { useEffect, useState } from 'react'

/** Returns the id of the section under the top 40% of the viewport, or '' above the first one. */
export function useActiveSection(sectionIds: readonly string[]): string {
  const [active, setActive] = useState('')

  useEffect(() => {
    let frame = 0
    function compute() {
      frame = 0
      const atBottom =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      if (atBottom) {
        setActive(sectionIds[sectionIds.length - 1])
        return
      }
      const probeY = window.innerHeight * 0.4
      let current = ''
      for (const id of sectionIds) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= probeY) current = id
      }
      setActive(current)
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(compute)
    }

    compute()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [sectionIds])

  return active
}
