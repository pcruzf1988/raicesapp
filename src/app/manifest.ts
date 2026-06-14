import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Raíces — Semillas que unen saberes',
    short_name: 'Raíces',
    description:
      'Marketplace agroecológico: productos campesino-indígenas directo del productor a tu mesa.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F5E9CC',
    theme_color: '#C9482F',
    lang: 'es-AR',
    categories: ['shopping', 'food'],
    icons: [
      { src: '/icon-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
