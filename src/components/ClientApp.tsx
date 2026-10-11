'use client'

import dynamic from 'next/dynamic'

const App = dynamic(() => import('../App'), {
  ssr: false,
  loading: () => <main className="shell" aria-busy="true" />,
})

export function ClientApp() {
  return <App />
}
