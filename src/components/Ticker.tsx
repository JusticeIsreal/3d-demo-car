'use client'
import { useEffect, useRef } from 'react'

const format = (n: number, decimals: number, prefix: string, suffix: string) =>
  prefix + n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix

// A telemetry number that counts up to its value on mount and rolls from the old value to the new one when it
// changes. Renders the final value (so server HTML and screen readers get the real number) and animates the text
// node directly, so there is no component state. Reduced motion: no counting.
export function Ticker({ value, decimals = 0, prefix = '', suffix = '', className = '' }: { value: number; decimals?: number; prefix?: string; suffix?: string; className?: string }) {
  const el = useRef<HTMLSpanElement>(null)
  const shown = useRef<number | null>(null)
  useEffect(() => {
    const node = el.current
    if (!node) return
    const from = shown.current ?? 0
    if (from === value || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      node.textContent = format(value, decimals, prefix, suffix)
      shown.current = value
      return
    }
    const start = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const p = Math.min((now - start) / 900, 1)
      const v = from + (value - from) * (1 - (1 - p) ** 3)
      node.textContent = format(v, decimals, prefix, suffix)
      shown.current = v
      if (p < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value, decimals, prefix, suffix])
  return (
    <span ref={el} className={`font-mono tabular-nums ${className}`}>
      {format(value, decimals, prefix, suffix)}
    </span>
  )
}
