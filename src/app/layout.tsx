import type { Metadata, Viewport } from 'next'
import { fontDisplay, fontHeading, fontBody } from '@/styles/fonts'
import { SITE_URL } from '@/lib/config'
import { ServiceWorkerRegister } from '@/components/pwa/sw-register'
import './globals.css'

const description =
  'Marketplace agroecológico que conecta productores campesino-indígenas con consumidores. Directo del productor a tu mesa.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Raíces — Semillas que unen saberes',
    template: '%s · Raíces',
  },
  description,
  applicationName: 'Raíces',
  appleWebApp: { capable: true, statusBarStyle: 'default', title: 'Raíces' },
  openGraph: {
    title: 'Raíces — Semillas que unen saberes',
    description,
    type: 'website',
    locale: 'es_AR',
    siteName: 'Raíces',
  },
}

export const viewport: Viewport = {
  themeColor: '#C9482F',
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
      <body className="min-h-full flex flex-col">
        {children}
        <ServiceWorkerRegister />
      </body>
    </html>
  )
}
