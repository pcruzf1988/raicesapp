import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/config'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // Producer area and API are not meant to be indexed.
      disallow: ['/productor/', '/api/', '/onboarding/'],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
