'use client'

import { usePathname } from 'next/navigation'
import { cars } from './cars'

export function NotFound() {
  const pathname = usePathname()
  const car = cars[pathname.length % cars.length]
  return (
    <main className="nf">
      <a className="brand" href="/" aria-label="OgaAutos home">
        <span className="brand-mark">O</span>
        <span>OgaAutos</span>
      </a>
      <div className="nf-body">
        <p className="eyebrow">Error 404 · {pathname}</p>
        <h1>Wrong turn.</h1>
        <p className="nf-text">This road doesn't exist. The {car.brand} {car.model} is still waiting for you on the main road.</p>
        <a className="nf-cta" href="/">Back to the fleet →</a>
      </div>
      <div className="nf-art" aria-hidden="true">
        <span>404</span>
        <img src={`/cars/${car.id}.webp`} alt="" />
      </div>
    </main>
  )
}
