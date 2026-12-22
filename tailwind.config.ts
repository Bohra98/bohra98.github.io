import type { Config } from 'tailwindcss'

const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`

export default {
  content: ['./index.html', './resume.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: token('bg'),
        elev: token('elev'),
        surface: token('surface'),
        card: token('card'),
        ink: token('ink'),
        muted: token('muted'),
        accent: token('accent'),
        onAccent: token('on-accent'),
      },
      fontFamily: {
        // The site uses Archivo (`sans`) and JetBrains Mono for drawing labels; the resume maps `display` to its own serif.
        display: ['var(--font-serif)'],
        serif: ['var(--font-serif)'],
        sans: ['var(--font-sans)'],
        mono: ['var(--font-mono)'],
      },
      maxWidth: {
        page: '84rem',
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(0.23, 1, 0.32, 1)',
        'in-out': 'cubic-bezier(0.77, 0, 0.175, 1)',
      },
      transitionDuration: {
        press: '140ms',
        ui: '200ms',
        panel: '280ms',
      },
    },
  },
  plugins: [],
} satisfies Config
