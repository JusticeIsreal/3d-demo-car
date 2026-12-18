// Warm the browser cache with a car's 3D model so picking it later swaps without a wait. Low priority, once per car.
const fetched = new Set<string>()

export const modelUrl = (id: string) => `/models/${id}.glb`

export function prefetchModel(id: string) {
  if (fetched.has(id) || typeof window === 'undefined') return
  fetched.add(id)
  fetch(modelUrl(id), { priority: 'low' } as RequestInit).catch(() => fetched.delete(id))
}

// The same, once the browser is idle (falls back to a short timeout where requestIdleCallback is missing).
export function prefetchWhenIdle(ids: string[]) {
  const run = () => ids.forEach(prefetchModel)
  if ('requestIdleCallback' in window) {
    const handle = window.requestIdleCallback(run, { timeout: 4000 })
    return () => window.cancelIdleCallback(handle)
  }
  const handle = setTimeout(run, 2500)
  return () => clearTimeout(handle)
}
