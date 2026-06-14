import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/config'
import { createClient } from '@/lib/supabase/server'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    '',
    '/categorias',
    '/productores',
    '/buscar',
    '/sobre',
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: 'daily',
    priority: path === '' ? 1 : 0.7,
  }))

  const supabase = await createClient()
  const [{ data: products }, { data: categories }, { data: producers }] =
    await Promise.all([
      supabase
        .from('products')
        .select('id, updated_at')
        .eq('is_visible', true),
      supabase.from('categories').select('slug'),
      supabase
        .from('profiles')
        .select('id, updated_at')
        .eq('onboarding_completed', true),
    ])

  const productRoutes: MetadataRoute.Sitemap = (products ?? []).map((p) => ({
    url: `${SITE_URL}/productos/${p.id}`,
    lastModified: p.updated_at ?? undefined,
    changeFrequency: 'weekly',
    priority: 0.6,
  }))

  const categoryRoutes: MetadataRoute.Sitemap = (categories ?? []).map((c) => ({
    url: `${SITE_URL}/categorias/${c.slug}`,
    changeFrequency: 'weekly',
    priority: 0.5,
  }))

  const producerRoutes: MetadataRoute.Sitemap = (producers ?? []).map((p) => ({
    url: `${SITE_URL}/productores/${p.id}`,
    lastModified: p.updated_at ?? undefined,
    changeFrequency: 'weekly',
    priority: 0.5,
  }))

  return [
    ...staticRoutes,
    ...productRoutes,
    ...categoryRoutes,
    ...producerRoutes,
  ]
}
