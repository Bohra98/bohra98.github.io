import type { RefObject } from 'react'
import { gsap, ScrollTrigger, useGSAP } from './gsap'
import { dur, ease, media, rise, stagger, start } from './tokens'

/**
 * The page's scroll-motion engine. Components mark elements with data attributes;
 * this hook finds them inside `scope` in document order (so triggers are created
 * top to bottom) and gives each one its animation:
 *
 * - `data-reveal`            fade up once. `data-delay` adds seconds.
 * - `data-stagger`           its direct children fade up in sequence.
 * - `data-mask="view"`       masked lines rise (see MaskLines).
 * - `data-chars`             letters rise one by one (see SplitChars).
 * - `data-line`              a rule draws from the left.
 * - `data-image="wipe|curtain"` a screenshot opens with a clip-path.
 * - `data-scale-in`          scales 0.96 to 1 as it scrolls into place.
 * - `data-parallax="40"`     drifts against the scroll, desktop only.
 * - `data-grid-fade`         a drafting grid fades in as its section arrives.
 * - `data-count`             counts up to its own value (see Metric).
 *
 * Nothing is hidden by CSS: start states are set by GSAP, so if this never runs
 * the page is simply static. With reduced motion, nothing animates.
 * All tweens and triggers live in one gsap context and are reverted on unmount.
 */
export function useScrollMotion(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add({ motion: media.motion, desktop: media.desktop }, (ctx) => {
        const { motion, desktop } = ctx.conditions as { motion: boolean; desktop: boolean }
        const root = scope.current
        if (!motion || !root) return
        const all = (sel: string) => gsap.utils.toArray<HTMLElement>(root.querySelectorAll(sel))
        const once = (trigger: Element, extra?: ScrollTrigger.Vars): ScrollTrigger.Vars => ({
          trigger,
          start,
          once: true,
          ...extra,
        })

        // Counters restore their real text if the context is reverted mid-count.
        const restore: Array<() => void> = []

        // Walk every marked element in document order.
        const selector =
          '[data-reveal],[data-stagger],[data-mask="view"],[data-chars],[data-kinetic],[data-line],[data-image],[data-scale-in],[data-parallax],[data-grid-fade],[data-count]'
        for (const el of all(selector)) {
          const d = el.dataset

          if (d.reveal !== undefined) {
            gsap.from(el, {
              y: rise,
              opacity: 0,
              duration: dur.reveal,
              ease: ease.out,
              delay: Number(d.delay ?? 0),
              scrollTrigger: once(el),
            })
          }

          if (d.stagger !== undefined) {
            gsap.from(el.children, {
              y: rise * 0.75,
              opacity: 0,
              duration: dur.reveal,
              ease: ease.out,
              stagger: stagger.base,
              delay: Number(d.delay ?? 0),
              scrollTrigger: once(el),
            })
          }

          if (d.mask === 'view') {
            gsap.from(el.querySelectorAll('[data-mask-line]'), {
              yPercent: 105,
              duration: dur.mask,
              ease: ease.out,
              stagger: stagger.base,
              scrollTrigger: once(el),
            })
          }

          if (d.chars !== undefined) {
            gsap.from(el.querySelectorAll('[data-char]'), {
              yPercent: 110,
              duration: 1.4,
              ease: ease.editorial,
              stagger: 0.05,
              scrollTrigger: once(el),
            })
          }

          if (d.kinetic !== undefined) {
            // Kinetic heading: words tip up from the baseline in 3D, tied to scroll.
            gsap.fromTo(
              el.querySelectorAll('[data-word]'),
              { rotateX: -85, yPercent: 60, opacity: 0 },
              {
                rotateX: 0,
                yPercent: 0,
                opacity: 1,
                ease: 'power2.out',
                stagger: 0.12,
                scrollTrigger: { trigger: el, start: 'top 90%', end: 'top 45%', scrub: 0.6 },
              },
            )
          }

          if (d.line !== undefined) {
            gsap.from(el, {
              scaleX: 0,
              transformOrigin: '0% 50%',
              duration: dur.line,
              ease: ease.inOut,
              delay: Number(d.delay ?? 0),
              scrollTrigger: once(el),
            })
          }

          if (d.image === 'wipe') {
            // ChapterTutor: opens left to right, like a page being scanned.
            gsap.fromTo(
              el,
              { clipPath: 'inset(0% 100% 0% 0%)' },
              {
                clipPath: 'inset(0% 0% 0% 0%)',
                duration: dur.image,
                ease: ease.inOut,
                clearProps: 'clipPath',
                scrollTrigger: once(el, { start: 'clamp(top 80%)' }),
              },
            )
          }

          if (d.image === 'curtain') {
            // Phutri: a curtain lifts while the picture settles, like an editorial spread.
            const img = el.querySelector('img')
            const tl = gsap.timeline({ scrollTrigger: once(el, { start: 'clamp(top 80%)' }) })
            tl.fromTo(
              el,
              { clipPath: 'inset(100% 0% 0% 0%)' },
              { clipPath: 'inset(0% 0% 0% 0%)', duration: dur.image, ease: ease.inOut, clearProps: 'clipPath' },
            )
            if (img) tl.from(img, { scale: 1.12, duration: 1.8, ease: ease.editorial, clearProps: 'transform' }, 0)
          }

          if (d.scaleIn !== undefined) {
            gsap.fromTo(
              el,
              { scale: 0.96 },
              {
                scale: 1,
                ease: 'none',
                scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 35%', scrub: 0.6 },
              },
            )
          }

          if (d.parallax !== undefined && desktop) {
            const dist = Number(d.parallax || 40)
            gsap.fromTo(
              el,
              { y: dist },
              {
                y: -dist,
                ease: 'none',
                scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
              },
            )
          }

          if (d.gridFade !== undefined) {
            gsap.fromTo(
              el,
              { opacity: 0 },
              {
                opacity: 1,
                ease: 'none',
                scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 40%', scrub: true },
              },
            )
          }

          if (d.count !== undefined) {
            const target = Number(d.count)
            const decimals = (d.count.split('.')[1] ?? '').length
            const fmt = new Intl.NumberFormat('en-US', {
              minimumFractionDigits: decimals,
              maximumFractionDigits: decimals,
            })
            const final = el.textContent
            const state = { v: 0 }
            el.textContent = fmt.format(0)
            gsap.to(state, {
              v: target,
              duration: dur.count,
              ease: 'power2.out',
              onUpdate: () => {
                el.textContent = fmt.format(state.v)
              },
              onComplete: () => {
                el.textContent = final
              },
              scrollTrigger: once(el, { start: 'clamp(top 92%)' }),
            })
            restore.push(() => {
              el.textContent = final
            })
          }
        }
        // Magnetic calls to action: they lean toward a fine pointer, then settle back.
        const unbind: Array<() => void> = []
        if (window.matchMedia('(pointer: fine)').matches) {
          for (const el of all('[data-magnetic]')) {
            const toX = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' })
            const toY = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' })
            const move = (e: PointerEvent) => {
              const r = el.getBoundingClientRect()
              toX((e.clientX - (r.left + r.width / 2)) * 0.25)
              toY((e.clientY - (r.top + r.height / 2)) * 0.35)
            }
            const leave = () => {
              toX(0)
              toY(0)
            }
            el.addEventListener('pointermove', move)
            el.addEventListener('pointerleave', leave)
            unbind.push(() => {
              el.removeEventListener('pointermove', move)
              el.removeEventListener('pointerleave', leave)
            })
          }
        }

        return () => {
          restore.forEach((fn) => fn())
          unbind.forEach((fn) => fn())
        }
      })

      // Fonts and late images change section heights; re-measure once they settle.
      const refresh = () => ScrollTrigger.refresh()
      document.fonts?.ready.then(refresh)
      window.addEventListener('load', refresh, { once: true })
      return () => {
        window.removeEventListener('load', refresh)
        mm.revert()
      }
    },
    { scope },
  )
}
