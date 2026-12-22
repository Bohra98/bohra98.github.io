import { useRef } from 'react'
import { LazyMotion, MotionConfig, domMax } from 'framer-motion'
import { useScrollMotion } from './lib/motion/useScrollMotion'
import { StageHost } from './three/StageHost'
import { Nav } from './components/layout/Nav'
import { Footer } from './components/layout/Footer'
import { ScrollProgress } from './components/layout/ScrollProgress'
import { Hero } from './components/hero/Hero'
import { Work } from './components/sections/Work'
import { Experience } from './components/sections/Experience'
import { About } from './components/sections/About'
import { Expertise } from './components/sections/Expertise'
import { Contact } from './components/sections/Contact'

function App() {
  // GSAP drives scroll motion for everything inside this root. Framer Motion is
  // kept only for small interactive pieces (nav underline, menu, copy label).
  const root = useRef<HTMLDivElement>(null)
  useScrollMotion(root)

  return (
    <LazyMotion features={domMax} strict>
      <MotionConfig reducedMotion="user">
        <div ref={root}>
        <a
          href="#main"
          className="sr-only z-[100] rounded-full bg-ink px-4 py-2 text-bg focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        {/* One shared WebGL canvas, fixed behind the page, loaded after first paint. */}
        <StageHost />
        <ScrollProgress />
        <Nav />
        <main id="main" tabIndex={-1} className="relative z-[1] outline-none">
          <Hero />
          <Work />
          <Expertise />
          <Experience />
          <About />
          <Contact />
        </main>
        <Footer />
        </div>
      </MotionConfig>
    </LazyMotion>
  )
}

export default App
