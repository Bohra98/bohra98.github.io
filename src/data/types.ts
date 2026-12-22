export interface ExperienceEntry {
  id: string
  company: string
  role: string
  period: string
  start: string // ISO yyyy-mm, used for <time>
  end?: string
  location: string
  summary: string
  bullets: string[]
  tags: string[]
  /** The role as one engineering story, for the site. */
  story: string
  /** Up to three outcomes; `metric` is set large. Taken from the resume bullets. */
  impact: { metric?: string; text: string }[]
}

export interface SkillGroup {
  id: string
  title: string
  note: string
  items: string[]
  /** Where this was used in production: company or product ids. */
  usedAt: string[]
}

export interface Credential {
  kind: 'Award' | 'Certification' | 'Education'
  title: string
  detail: string
}

export interface Screenshot {
  src: string
  srcSet: string
  width: number
  height: number
  alt: string
  caption: string
}

/** What the product does, in one line. Kept brief on purpose: no internals. */
export interface Feature {
  id: string
  label: string
  body: string
  /** Real in-app screens for this feature, per theme. Captured with a demo account. */
  shots?: {
    alt: string
    desktop: Record<'light' | 'dark', { src: string; srcSet: string }>
    mobile: Record<'light' | 'dark', string>
  }
}

/**
 * A product overview. Deliberately limited to public, product-level facts:
 * how it works inside stays private (owner decision, Dec 2026).
 */
export interface Project {
  id: 'chaptertutor' | 'phutri'
  name: string
  tagline: string
  category: string
  summary: string
  liveUrl: string
  liveLabel: string
  statusLine: string
  role: string
  desktop: Screenshot
  mobile: Screenshot
  /** One line: what it is made with, and its state. */
  medium: string
  featuresTitle: string
  features: Feature[]
  stack: string[]
}
