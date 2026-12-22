import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

// Register once, before any component runs GSAP code.
gsap.registerPlugin(ScrollTrigger, useGSAP)
// Mobile browsers resize the viewport as the URL bar hides; don't recalc on that.
ScrollTrigger.config({ ignoreMobileResize: true })

export { gsap, ScrollTrigger, useGSAP }
