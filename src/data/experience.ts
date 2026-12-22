import type { Credential, ExperienceEntry } from './types'

export const experience: ExperienceEntry[] = [
  {
    id: 'coforge',
    company: 'Coforge',
    role: 'Senior Software Engineer',
    period: 'Sep 2023 — Present',
    start: '2023-09',
    location: 'Bengaluru, India',
    summary:
      'Micro-frontend platform with a server-driven UI layer, test automation, mentoring, and an MCP-based AI agent.',
    story:
      'I architect the frontend platform: a Webpack Module Federation shell with a schema-driven UI layer, so five product teams define screens declaratively and release on their own schedule.',
    impact: [
      { metric: '40%', text: 'fewer deployment bottlenecks across five independently releasing teams' },
      { metric: '~22%', text: 'faster React rendering after profiling, memoization and state normalization' },
      { metric: '~35%', text: 'more defects caught before production with Jest and Cypress in CI' },
    ],
    bullets: [
      'Architected a Webpack Module Federation micro-frontend platform with a server-driven UI (SDUI) configuration layer, enabling five product teams to ship independent releases and reducing deployment bottlenecks by 40%.',
      'Designed a schema-driven configuration system and component abstraction layers for the SDUI platform, so product teams define UI structure, data bindings and interactions declaratively without code changes.',
      'Improved React application performance by ~22% through profiling, memoization, state normalization and rendering optimization.',
      'Strengthened Jest and Cypress automation in CI/CD, improving pre-production defect detection by ~35% and cutting regression-cycle effort by ~2 days.',
      'Delivered responsive, WCAG-compliant dashboard interfaces with Product, Design and QA.',
      'Mentored ~4 engineers and contributed to architecture decisions, code reviews and engineering standards.',
      'Building “Pluto”, an MCP-based AI agent that automates Gauge test-specification generation for a Flask/Angular application.',
    ],
    tags: [
      'React',
      'TypeScript',
      'Node.js',
      'Python',
      'GraphQL',
      'Module Federation',
      'Server-driven UI',
      'Jest',
      'Cypress',
      'GitHub Actions',
      'WCAG',
      'MCP',
      'Angular',
      'Flask',
    ],
  },
  {
    id: 'tridhya',
    company: 'Tridhya Tech Limited',
    role: 'Full-Stack Engineer (MERN)',
    period: 'Apr 2021 — Sep 2023',
    start: '2021-04',
    end: '2023-09',
    location: 'Ahmedabad, India',
    summary:
      'Insurance platform: monolith to microservices, delivery pipelines and access control.',
    story:
      'I helped take an insurance platform from a monolith to Node.js microservices, then made shipping and access safe: build pipelines, automated checks and role-based access.',
    impact: [
      { metric: '45%', text: 'fewer deployment errors with GitHub Actions and Jenkins pipelines' },
      { text: 'Fine-grained RBAC with JWT and OAuth 2.0 closed the access issues a third-party audit flagged' },
      { text: 'Led code reviews and mentored junior engineers' },
    ],
    bullets: [
      'Migrated a legacy monolith into Node.js microservices that scale and deploy independently for insurance workflows.',
      'Reduced deployment errors by 45% by building GitHub Actions and Jenkins pipelines with build validation, automated testing and security checks.',
      'Addressed unauthorized-access vulnerabilities flagged in a third-party audit by designing fine-grained RBAC with JWT, OAuth 2.0 and OWASP-aligned practices.',
      'Led code reviews and mentored junior engineers, applying clean architecture, SOLID principles and Agile practices.',
    ],
    tags: [
      'React',
      'Node.js',
      'Express',
      'MongoDB',
      'TypeScript',
      'Microservices',
      'JWT / OAuth 2.0',
      'GitHub Actions',
      'Jenkins',
    ],
  },
  {
    id: 'epistic',
    company: 'Epistic Technologies',
    role: 'Software Engineer',
    period: 'Feb 2020 — Feb 2021',
    start: '2020-02',
    end: '2021-02',
    location: 'Ahmedabad, India',
    summary: 'WebRTC video conferencing platform, from signaling to client.',
    story:
      'I built a WebRTC video conferencing platform end to end: signaling, ICE negotiation, TURN/STUN infrastructure and the React clients.',
    impact: [
      { metric: '10,000+', text: 'concurrent users at 98% uptime' },
      { metric: '40%', text: 'faster MongoDB queries at peak, responses under 200 ms' },
    ],
    bullets: [
      'Supported 10,000+ concurrent users at 98% uptime by engineering a WebRTC video conferencing platform with signaling, ICE negotiation, TURN/STUN infrastructure and React-based clients.',
      'Reduced MongoDB query execution time by 40% under peak load by redesigning schemas and adding compound indexes, keeping responses under 200 ms during concurrent sessions.',
    ],
    tags: ['React', 'Node.js', 'WebRTC', 'TURN / STUN', 'MongoDB'],
  },
]

export const earlier = {
  company: 'Episodic Labs',
  role: 'Android Developer (Internship)',
  period: 'Aug 2019 — Feb 2020',
  start: '2019-08',
  end: '2020-02',
  detail:
    'Cricket analytics mobile app with predictive player-performance modelling, offline storage (SQLite) and player-tracking dashboards.',
}

export const credentials: Credential[] = [
  {
    kind: 'Award',
    title: 'Jarvis AI Award',
    detail: 'Recognized for AI-driven innovation and technical contribution.',
  },
  {
    kind: 'Award',
    title: 'Pat on the Back',
    detail: 'Received multiple times for performance and teamwork.',
  },
  {
    kind: 'Award',
    title: 'Value of Privacy',
    detail: 'For privacy and security work, including E2EE and RBAC systems.',
  },
  {
    kind: 'Certification',
    title: 'Google Cloud Fundamentals: Core Infrastructure',
    detail: 'Google Cloud via Coursera',
  },
  {
    kind: 'Certification',
    title: 'Full-Stack Web Development with React',
    detail: 'The Hong Kong University of Science and Technology',
  },
  {
    kind: 'Certification',
    title: 'Python for Everybody',
    detail: 'University of Michigan via Coursera',
  },
  {
    kind: 'Education',
    title: 'B.E., Information & Communication Technology',
    detail: 'Gujarat Technological University · 2015 — 2019',
  },
]
