/**
 * The hero's technology ecosystem: five disciplines, each an orbit of tools.
 *
 * Verified against src/data/skills.ts, src/data/experience.ts and
 * src/data/projects.ts (from the resume) and the product repos. "where" only
 * names a place when the record shows the tool was used there; tools that are
 * on the resume without a named place say so plainly. Left out on purpose
 * because nothing on record supports them: Claude, LangChain, Microsoft Azure.
 */
export interface Tech {
  id: string
  name: string
  /** Key into src/lib/techIcons.ts. */
  icon: string
  category: string
  where: string
}

export interface TechGroup {
  id: 'frontend' | 'backend' | 'ai' | 'data' | 'cloud'
  title: string
  techs: Tech[]
}

const toolkit = (area: string) => `Part of my ${area} toolkit.`

export const ecosystem: TechGroup[] = [
  {
    id: 'frontend',
    title: 'Frontend Engineering',
    techs: [
      { id: 'react', name: 'React', icon: 'react', category: 'Frontend Engineering', where: "Every role since 2020, including Coforge's micro-frontend platform, and both products." },
      { id: 'typescript', name: 'TypeScript', icon: 'typescript', category: 'Frontend Engineering', where: 'Coforge and Tridhya, and the Phutri frontend.' },
      { id: 'javascript', name: 'JavaScript', icon: 'javascript', category: 'Frontend Engineering', where: 'Every frontend role since 2020.' },
      { id: 'nextjs', name: 'Next.js', icon: 'nextdotjs', category: 'Frontend Engineering', where: 'The Phutri frontend.' },
      { id: 'angular', name: 'Angular', icon: 'angular', category: 'Frontend Engineering', where: 'Coforge.' },
    ],
  },
  {
    id: 'backend',
    title: 'Backend Engineering',
    techs: [
      { id: 'python', name: 'Python', icon: 'python', category: 'Backend and AI Engineering', where: 'Coforge, and the FastAPI services behind ChapterTutor and Phutri.' },
      { id: 'nodejs', name: 'Node.js', icon: 'nodedotjs', category: 'Backend Engineering', where: "Coforge, Tridhya's move from a monolith to microservices, and Epistic." },
      { id: 'fastapi', name: 'FastAPI', icon: 'fastapi', category: 'Backend Engineering', where: 'The APIs behind ChapterTutor and Phutri.' },
      { id: 'express', name: 'Express', icon: 'express', category: 'Backend Engineering', where: "Tridhya's Node.js microservices." },
    ],
  },
  {
    id: 'ai',
    title: 'AI Engineering',
    techs: [
      { id: 'openai', name: 'OpenAI', icon: 'openai', category: 'AI Engineering', where: 'ChapterTutor.' },
      { id: 'gemini', name: 'Gemini', icon: 'googlegemini', category: 'AI Engineering', where: 'Phutri.' },
      { id: 'mcp', name: 'MCP', icon: 'modelcontextprotocol', category: 'AI Engineering', where: 'Pluto, an MCP-based agent I am building at Coforge.' },
      { id: 'rag', name: 'RAG', icon: 'rag', category: 'AI Engineering', where: toolkit('AI engineering') },
    ],
  },
  {
    id: 'data',
    title: 'Databases',
    techs: [
      { id: 'postgresql', name: 'PostgreSQL', icon: 'postgresql', category: 'Databases', where: 'The Phutri database.' },
      { id: 'mongodb', name: 'MongoDB', icon: 'mongodb', category: 'Databases', where: 'Tridhya and Epistic, including 40% faster queries at peak at Epistic.' },
      { id: 'redis', name: 'Redis', icon: 'redis', category: 'Databases', where: toolkit('backend') },
    ],
  },
  {
    id: 'cloud',
    title: 'Cloud and Infrastructure',
    techs: [
      { id: 'gcp', name: 'Google Cloud', icon: 'googlecloud', category: 'Cloud and Infrastructure', where: 'ChapterTutor runs on Cloud Run.' },
      { id: 'docker', name: 'Docker', icon: 'docker', category: 'Cloud and Infrastructure', where: 'The ChapterTutor containers on Cloud Run.' },
      { id: 'aws', name: 'AWS', icon: 'aws', category: 'Cloud and Infrastructure', where: toolkit('cloud') },
      { id: 'kubernetes', name: 'Kubernetes', icon: 'kubernetes', category: 'Cloud and Infrastructure', where: toolkit('cloud') },
    ],
  },
]

/** Tools that work together in the products and roles above. Drawn as live connections. */
export const techLinks: Array<[string, string]> = [
  ['react', 'typescript'],
  ['typescript', 'javascript'],
  ['react', 'nextjs'],
  ['nextjs', 'fastapi'],
  ['react', 'fastapi'],
  ['fastapi', 'python'],
  ['python', 'openai'],
  ['python', 'gemini'],
  ['python', 'mcp'],
  ['nodejs', 'express'],
  ['nodejs', 'typescript'],
  ['express', 'mongodb'],
  ['fastapi', 'postgresql'],
  ['docker', 'gcp'],
  ['docker', 'kubernetes'],
  ['openai', 'rag'],
]

export const allTechs = ecosystem.flatMap((g) => g.techs.map((t) => ({ ...t, group: g.id })))
export const techById = new Map(allTechs.map((t) => [t.id, t]))
