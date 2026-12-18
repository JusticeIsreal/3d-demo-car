'use client'
import { useRef } from 'react'

// Pointer-driven motion for desktop only (64rem and up) and only without prefers-reduced-motion. Both write the
// transform straight onto the element, so there is no component state and no re-render per pointer move.
const allowed = () =>
  window.matchMedia('(min-width: 64rem)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches

const unit = (e: React.PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect()
  return { x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 }
}

// Extra tilt that follows the pointer, on top of a card's own resting tilt.
export function PointerTilt({ children, className = '', strength = 1 }: { children: React.ReactNode; className?: string; strength?: number }) {
  const el = useRef<HTMLDivElement>(null)
  return (
    <div
      ref={el}
      className={`transition-transform duration-300 ease-out ${className}`}
      onPointerMove={(e) => {
        if (!el.current || !allowed()) return
        const { x, y } = unit(e)
        el.current.style.transform = `perspective(1000px) rotateX(${(-y * 5 * strength).toFixed(2)}deg) rotateY(${(x * 6 * strength).toFixed(2)}deg)`
      }}
      onPointerLeave={() => {
        if (el.current) el.current.style.transform = ''
      }}
    >
      {children}
    </div>
  )
}

// Magnetic button: leans a few pixels toward the pointer while it hovers.
export function Magnetic({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const el = useRef<HTMLDivElement>(null)
  return (
    <div
      ref={el}
      className={`transition-transform duration-200 ease-out ${className}`}
      onPointerMove={(e) => {
        if (!el.current || !allowed()) return
        const { x, y } = unit(e)
        el.current.style.transform = `translate(${(x * 14).toFixed(1)}px, ${(y * 8).toFixed(1)}px)`
      }}
      onPointerLeave={() => {
        if (el.current) el.current.style.transform = ''
      }}
    >
      {children}
    </div>
  )
}
