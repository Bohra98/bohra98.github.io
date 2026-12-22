import { useCallback, useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'theme'

export function readStoredTheme(): Theme | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return value === 'light' || value === 'dark' ? value : null
  } catch {
    return null
  }
}

export function systemTheme(): Theme {
  if (typeof window === 'undefined' || !window.matchMedia) return 'dark'
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

function applyTheme(theme: Theme) {
  document.documentElement.setAttribute('data-theme', theme)
}

/**
 * Follows the OS theme until the visitor picks one; a manual pick is persisted
 * and wins from then on.
 */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => {
    const attr =
      typeof document !== 'undefined' ? document.documentElement.getAttribute('data-theme') : null
    return attr === 'light' || attr === 'dark' ? attr : (readStoredTheme() ?? systemTheme())
  })

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  useEffect(() => {
    if (!window.matchMedia) return
    const query = window.matchMedia('(prefers-color-scheme: light)')
    const onChange = () => {
      if (readStoredTheme() === null) setTheme(query.matches ? 'light' : 'dark')
    }
    query.addEventListener?.('change', onChange)
    return () => query.removeEventListener?.('change', onChange)
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme((current) => {
      const next: Theme = current === 'dark' ? 'light' : 'dark'
      try {
        localStorage.setItem(STORAGE_KEY, next)
      } catch {
        /* storage unavailable: the choice lasts for this visit */
      }
      return next
    })
  }, [])

  return { theme, toggleTheme }
}
