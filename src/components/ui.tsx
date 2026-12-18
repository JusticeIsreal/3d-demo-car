import { useId } from 'react'

// Shared HUD building blocks. Colours, fonts and the bevel shape come from tokens in app/globals.css.

// Cockpit tilt for the side cards on desktop: the outer edge comes toward the viewer.
const tilts = {
  left: 'lg:origin-left lg:[transform:perspective(900px)_rotateY(14deg)]',
  right: 'lg:origin-right lg:[transform:perspective(900px)_rotateY(-14deg)]',
}

// Frosted-glass notched card: the 3D scene shows through a blurred, tinted face, edged by a thin cyan-to-violet line
// with a soft glow and small corner brackets. On hover a light sweeps across the face and along the edge.
// The glow is a blurred copy of the edge on its own layer: a CSS filter on an ancestor would stop backdrop-filter
// from seeing the scene, so nothing above the glass face may carry one.
export function Panel({ children, className = '', padding = 'p-5', tilt }: { children: React.ReactNode; className?: string; padding?: string; tilt?: keyof typeof tilts }) {
  return (
    <section className={`glass-panel relative [--bevel-outer:var(--bevel)] ${tilt ? tilts[tilt] : ''} ${className}`}>
      <span aria-hidden className="pointer-events-none absolute -inset-0.5 opacity-80 blur-[7px]">
        <span className="bevel-ring neon-edge absolute inset-0 [--ring:3px]" />
      </span>
      <div className={`bevel glass relative h-full ${padding}`}>{children}</div>
      <span aria-hidden className="bevel panel-sweep pointer-events-none absolute inset-0" />
      {/* Double border: the bright outer bevel line and a fainter hairline a few px inside it, both following the
          notched corners (the inner one's corner cut is smaller by the inset times tan 22.5deg). */}
      <span aria-hidden className="bevel-ring neon-edge pointer-events-none absolute inset-0" />
      <span aria-hidden className="bevel-ring pointer-events-none absolute inset-[5px] bg-[linear-gradient(135deg,rgb(39_225_255/0.6),rgb(159_212_255/0.28)_50%,rgb(154_91_255/0.6))] [--bevel:calc(var(--bevel-outer)-2px)]" />
      <span aria-hidden className="bevel-ring edge-sweep pointer-events-none absolute inset-0 [--ring:1.5px]" />
      <Brackets />
    </section>
  )
}

// Four small L-shaped brackets just outside the card's corners, cyan on the left, violet on the right.
const Brackets = () => (
  <>
    {[
      'top-[-5px] left-[-5px] border-t-2 border-l-2 border-cyan/90',
      'top-[-5px] right-[-5px] border-t border-r border-violet/70',
      'bottom-[-5px] left-[-5px] border-b border-l border-cyan/70',
      'bottom-[-5px] right-[-5px] border-b-2 border-r-2 border-violet/90',
    ].map((place) => (
      <span key={place} aria-hidden className={`pointer-events-none absolute size-3 ${place}`} />
    ))}
  </>
)

export const Dot = ({ tone = 'cyan' }: { tone?: 'cyan' | 'alert' }) => (
  <span
    aria-hidden
    className={`inline-block size-2 shrink-0 animate-blink rounded-full ${tone === 'cyan' ? 'bg-cyan shadow-[0_0_8px_var(--color-cyan)]' : 'bg-alert shadow-[0_0_8px_var(--color-alert)]'}`}
  />
)

export const Label = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <p className={`hud flex items-center gap-2 text-mute ${className}`}>{children}</p>
)

// Label over a value, with a hairline under it.
export const Row = ({ label, children }: { label: React.ReactNode; children: React.ReactNode }) => (
  <div className="border-b border-line py-3.5 last:border-0">
    <Label>{label}</Label>
    <div className="mt-1.5 flex items-center gap-3 text-[0.9375rem] tracking-[0.08em] text-ink uppercase">{children}</div>
  </div>
)

// Big glowing call to action; wrap it in a <Link> or <button> with className="group block". On hover its border rotates.
export function Cta({ children }: { children: React.ReactNode }) {
  // Unique gradient id: with two buttons on a page (phone and desktop) a shared id would point at the hidden one.
  const chev = `cta-chev-${useId().replace(/[^\w-]/g, '')}`
  return (
    <span className="block drop-shadow-[0_0_22px_rgb(58_123_255/0.7)] group-disabled:opacity-40">
      <span className="bevel cta-edge block p-[3px] motion-safe:group-hover:animate-edge-spin motion-safe:group-focus-visible:animate-edge-spin">
        <span className="bevel flex items-center justify-center gap-5 bg-abyss bg-linear-to-r from-azure/25 via-transparent to-violet/20 px-6 py-4 font-display text-sm tracking-[0.24em] lg:px-8 lg:py-5 lg:text-base lg:tracking-[0.28em] whitespace-nowrap text-ink uppercase [-webkit-text-stroke:0.5px_currentColor] [text-shadow:0_0_12px_rgb(230_238_255/0.5)]">
          {children}
          <svg aria-hidden viewBox="0 0 34 24" className="h-6 w-9 shrink-0 drop-shadow-[0_0_6px_var(--color-cyan)]">
            <defs>
              <linearGradient id={chev} x1="0" x2="1">
                <stop offset="0" stopColor="var(--color-cyan)" /><stop offset="1" stopColor="var(--color-azure)" />
              </linearGradient>
            </defs>
            <path fill={`url(#${chev})`} d="M0 0h7l10 12L7 24H0l10-12zM15 0h7l10 12-10 12h-7l10-12z" />
          </svg>
        </span>
      </span>
    </span>
  )
}

export const Chevrons = ({ className = '' }: { className?: string }) => (
  <svg aria-hidden viewBox="0 0 24 24" className={`size-6 ${className}`} fill="none" stroke="currentColor" strokeWidth="2.5">
    <path d="M5 5l7 7-7 7M12 5l7 7-7 7" />
  </svg>
)

export const Pin = () => (
  <svg aria-hidden viewBox="0 0 24 24" className="size-4 text-cyan" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 21s7-6.2 7-11.5a7 7 0 10-14 0C5 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" />
  </svg>
)

export const Check = () => (
  <svg aria-hidden viewBox="0 0 24 24" className="size-5 text-cyan" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="9" /><path d="M8 12.5l2.7 2.7L16 9.8" />
  </svg>
)
