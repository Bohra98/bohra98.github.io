import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

/*
 * Markup-only motion primitives. They carry data attributes that the GSAP engine
 * (src/lib/motion/useScrollMotion.ts) animates. No start state lives in CSS, so
 * content is always visible if scripts or motion are off.
 */

interface RevealProps {
  children: ReactNode
  className?: string
  /** Extra delay, in seconds. */
  delay?: number
}

/** Fades content up once, as it enters the viewport. */
export function Reveal({ children, className, delay }: RevealProps) {
  return (
    <div data-reveal="" data-delay={delay} className={className}>
      {children}
    </div>
  )
}

interface MaskLinesProps {
  lines: readonly string[]
  className?: string
  lineClassName?: string
  /** `mount` is played by the hero's entrance timeline; `view` by scroll. */
  trigger?: 'mount' | 'view'
}

/** Each line rises out of its own mask. The text stays real text for readers and search. */
export function MaskLines({ lines, className, lineClassName, trigger = 'view' }: MaskLinesProps) {
  return (
    <span data-mask={trigger} className={cn('block', className)}>
      {lines.map((text) => (
        <span key={text} className={cn('block overflow-hidden pb-[0.08em] -mb-[0.08em]', lineClassName)}>
          <span data-mask-line="" className="block will-change-transform">
            {text}
          </span>
        </span>
      ))}
    </span>
  )
}

/**
 * Letters rise one at a time. Screen readers get the word once, from the
 * visually hidden copy; the split letters are hidden from them.
 */
export function SplitChars({ text }: { text: string }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span data-chars="" aria-hidden="true" className="block">
        {[...text].map((ch, i) => (
          <span key={i} className="-mb-[0.1em] inline-block overflow-hidden pb-[0.1em] align-bottom">
            <span data-char="" className="inline-block">
              {ch}
            </span>
          </span>
        ))}
      </span>
    </>
  )
}

/** Screenshot reveal: `wipe` opens left to right, `curtain` lifts from the bottom. */
export function ImageReveal({
  children,
  className,
  variant = 'wipe',
}: {
  children: ReactNode
  className?: string
  variant?: 'wipe' | 'curtain'
}) {
  return (
    <div data-image={variant} className={cn('overflow-hidden', className)}>
      {children}
    </div>
  )
}

/** A hairline rule that draws in from the left. */
export function Rule({ className, delay }: { className?: string; delay?: number }) {
  return <div aria-hidden="true" data-line="" data-delay={delay} className={cn('h-px w-full bg-ink/15', className)} />
}

/**
 * A verified metric such as "~22%" or "10,000+". The number counts up visually;
 * screen readers only ever get the final value.
 */
export function Metric({ value, className }: { value: string; className?: string }) {
  const match = value.match(/^([^\d]*)([\d,.]+)(.*)$/)
  if (!match) return <span className={className}>{value}</span>
  const [, pre, num, post] = match
  return (
    <span className={className}>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="tabular-nums">
        {pre}
        <span data-count={num.replace(/,/g, '')}>{num}</span>
        {post}
      </span>
    </span>
  )
}
