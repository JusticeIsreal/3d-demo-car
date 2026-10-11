import type { Metadata, Viewport } from 'next'
import '../styles.css'
import '../variants/VariantE.css'

export const metadata: Metadata = {
  title: 'OgaAutos',
  description: 'Browse the OgaAutos fleet and book a car in 3D.',
}

export const viewport: Viewport = {
  themeColor: '#f6f5f2',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
