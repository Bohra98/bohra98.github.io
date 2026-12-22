export const profile = {
  name: 'Yuvraj Bohra',
  initials: 'YB',
  role: 'Senior Full-Stack Engineer',
  focus: ['Frontend Architecture', 'AI Engineering'],
  location: 'Bengaluru, India',
  timeZone: 'Asia/Kolkata',
  employer: 'Coforge',
}

export const hero = {
  title: ['Frontend platforms at scale.', 'AI products in production.'],
  lede: "I'm Yuvraj Bohra, a senior full-stack engineer with six years in production. At Coforge I architect the micro-frontend platform that five product teams release on. On my own, I designed, built and run two live AI products.",
  // Used by the resume page.
  eyebrow: 'Senior Full-Stack Engineer · Frontend Architecture · AI Engineering',
  // Rendered line by line; `em` marks the italic serif word.
  lines: [
    [{ text: 'Frontends built to scale,' }],
    [{ text: 'platforms built to hold,' }],
    [{ text: 'and AI products that ' }, { text: 'ship.', em: true }],
  ],
  intro:
    "I'm Yuvraj, a senior engineer at Coforge with 6+ years in React, TypeScript and Node.js, most recently architecting a micro-frontend platform that five product teams release on independently. I also build GenAI products and MCP-based agents. Two of those products are live.",
  facts: [
    { value: '6+', label: 'years in production engineering' },
    { value: '3', label: 'companies: Coforge, Tridhya, Epistic' },
    { value: '2', label: 'AI products I built and run, both live' },
  ],
}

export const about = {
  heading: 'From shipping features to owning the system.',
  paragraphs: [
    'I started on a WebRTC conferencing platform, moved to MERN microservices for insurance, and now work on frontend platform architecture: micro-frontends, a server-driven UI layer, accessibility, and the test automation that keeps releases honest.',
    'The habit I trust most is reading the constraint before picking the tool: add a queue, a cluster or a cache when the workload asks for it, and take it out again when it stops earning its place.',
    "Now I'm moving from implementation toward architecture and product ownership: mentoring, design reviews, cost and reliability, with AI (LLM apps, agents, MCP) treated as one more system to engineer carefully rather than a demo.",
  ],
  principles: [
    {
      title: 'Constraints first',
      body: 'Pick infrastructure for the workload you have. Add a queue, a cluster or a cache when the numbers ask for it.',
    },
    {
      title: 'Know the bill',
      body: 'Every paid AI call passes a budget check first, and retries live in one place so they are counted.',
    },
    {
      title: 'Fail closed',
      body: 'Missing config stops the service at start-up. Payments are trusted only after a verified webhook.',
    },
    {
      title: 'Test what ships',
      body: 'Backend and frontend suites run in CI, and a failing suite blocks the deploy.',
    },
  ],
}

export const contact = {
  email: 'bohrayuvraj@gmail.com',
  linkedin: 'https://www.linkedin.com/in/yuvrajbohra/',
  linkedinLabel: 'in/yuvrajbohra',
  github: 'https://github.com/Bohra98',
  githubLabel: 'Bohra98',
  resume: '/resume.html',
  heading: 'Building something that needs both the interface and the system behind it?',
  sub: 'Open to senior frontend, full-stack and AI product engineering roles. The fastest way to reach me is email.',
}

export const nav = [
  { id: 'work', label: 'Work' },
  { id: 'expertise', label: 'Expertise' },
  { id: 'experience', label: 'Experience' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
] as const
