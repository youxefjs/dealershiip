import type { ReactNode } from 'react'
import { useInView } from '@/hooks/useScroll'

interface Props {
  children: ReactNode
  delay?: number
  className?: string
}

/** One-shot scroll-triggered entrance with optional stagger delay (ms). */
export function Reveal({ children, delay = 0, className = '' }: Props) {
  const { ref, inView } = useInView(0.15)
  return (
    <div
      ref={ref}
      className={`reveal ${inView ? 'is-in' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  )
}
