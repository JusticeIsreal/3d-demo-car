// US display units for the spec cards. The fleet data stays metric (lib/cars.ts); this only converts what is shown.
import type { Specs } from './cars'

export const mph = (kmh: number) => Math.round(kmh * 0.621371)
// 0-60 mph comes a little before 0-100 km/h (62 mph); 0.96 of the 0-100 time is the usual rule of thumb.
export const zeroToSixty = (zeroTo100: number) => Math.round(zeroTo100 * 0.96 * 10) / 10
export const miles = (km: number) => Math.round(km * 0.621371)
export const mpg = (litresPer100km: number) => Math.round(235.215 / litresPer100km)
export const cubicFeet = (litres: number) => Math.round(litres * 0.0353147 * 10) / 10

// Efficiency as one US figure: EVs show range, plug-ins their electric range, everything else MPG.
// `fill` is the spec bar, 0 to 1, on a scale shared by the fleet.
export function usEfficiency(efficiency: Specs['efficiency']) {
  const range = efficiency.match(/^(\d+) km range/)
  if (range) {
    const mi = miles(Number(range[1]))
    return { label: 'Range', value: mi, suffix: ' mi', fill: Math.min(mi / 420, 1) }
  }
  const ev = efficiency.match(/^(\d+) km EV/)
  if (ev) {
    const mi = miles(Number(ev[1]))
    return { label: 'EV range', value: mi, suffix: ' mi', fill: Math.min(mi / 60, 1) }
  }
  const litres = Number(efficiency.match(/([\d.]+) L\/100km/)?.[1])
  const n = mpg(litres)
  return { label: 'MPG', value: n, suffix: '', fill: Math.min(Math.max(n / 55, 0.05), 1) }
}
