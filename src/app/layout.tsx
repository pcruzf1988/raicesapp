import type { Metadata } from 'next'
import { fontDisplay, fontHeading, fontBody } from '@/styles/fonts'
import './globals.css'

export const metadata: Metadata = {
  title: 'Raíces — Semillas que unen saberes',
  description:
    'Marketplace agroecológico que conecta productores campesino-indígenas con consumidores. Directo del productor a tu mesa.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="es-AR"
      className={`${fontDisplay.variable} ${fontHeading.variable} ${fontBody.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  )
}
