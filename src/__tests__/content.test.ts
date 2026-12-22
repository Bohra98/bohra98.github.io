import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { projects } from '../data/projects'
import { contact } from '../data/site'
import { experience } from '../data/experience'
import { allTechs, techLinks } from '../data/ecosystem'
import { techMark } from '../lib/techIcons'

const publicDir = resolve(__dirname, '../../public')

describe('content integrity', () => {
  it('never links to the private project repositories', () => {
    const blob = JSON.stringify({ projects, contact })
    expect(blob).not.toMatch(/github\.com\/Bohra98\/(chaptertutor|phutri)/i)
  })

  it('references screenshots that exist in public/', () => {
    for (const p of projects) {
      for (const shot of [p.desktop, p.mobile]) {
        for (const entry of shot.srcSet.split(',')) {
          const path = entry.trim().split(' ')[0]
          expect(existsSync(resolve(publicDir, `.${path}`)), path).toBe(true)
        }
      }
    }
  })

  it('keeps product internals off the site (overview fields only)', () => {
    const blob = JSON.stringify(projects)
    expect(blob).not.toMatch(/cloud run job|heartbeat|server-sent|sse\b|webhook|quota|pgvector|redis|kubernetes|gke|cloud tasks/i)
  })

  it('lists the roles in reverse chronological order', () => {
    const starts = experience.map((e) => e.start)
    expect([...starts].sort().reverse()).toEqual(starts)
  })

  it('keeps the hero ecosystem to tools on record', () => {
    const names = allTechs.map((t) => t.name.toLowerCase())
    // Not supported by the resume, the site data or the product repos.
    for (const missing of ['claude', 'langchain', 'azure']) expect(names.join(' ')).not.toContain(missing)
    for (const t of allTechs) {
      expect(t.where.length, t.id).toBeGreaterThan(5)
      expect(techMark(t.icon), t.id).toBeTruthy()
    }
    const ids = new Set(allTechs.map((t) => t.id))
    for (const [a, b] of techLinks) expect(ids.has(a) && ids.has(b), `${a}-${b}`).toBe(true)
  })
})
