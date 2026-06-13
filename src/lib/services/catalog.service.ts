import { cache } from 'react'
import { createClient } from '@/lib/supabase/server'

// Read model for public catalog surfaces. Uses the server client (anon) so
// these pages are SSR-friendly and indexable.
const PRODUCT_SELECT =
  'id, title, price, unit, stock_quantity, is_visible, is_seasonal, created_at, ' +
  'product_photos(storage_path, display_order), profiles(id, full_name)'

export type CatalogProduct = {
  id: string
  title: string
  price: number | null
  unit: string
  stock_quantity: number
  is_visible: boolean
  is_seasonal: boolean
  created_at: string
  product_photos: { storage_path: string; display_order: number }[]
  profiles: { id: string; full_name: string } | null
}

export async function recentProducts(limit = 12): Promise<CatalogProduct[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('products')
    .select(PRODUCT_SELECT)
    .eq('is_visible', true)
    .order('created_at', { ascending: false })
    .limit(limit)
  return (data ?? []) as unknown as CatalogProduct[]
}

export async function seasonalProducts(limit = 12): Promise<CatalogProduct[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('products')
    .select(PRODUCT_SELECT)
    .eq('is_visible', true)
    .eq('is_seasonal', true)
    .order('created_at', { ascending: false })
    .limit(limit)
  return (data ?? []) as unknown as CatalogProduct[]
}

export type ProductDetail = {
  id: string
  title: string
  description: string | null
  price: number | null
  unit: string
  stock_quantity: number
  is_visible: boolean
  is_seasonal: boolean
  product_photos: { storage_path: string; display_order: number }[]
  profiles:
    | {
        id: string
        full_name: string
        phone: string
        bio: string | null
        cooperative: string | null
        regions: { province: string; locality: string } | null
      }
    | null
}

// cache(): generateMetadata and the page share a single query per request.
export const productById = cache(async function productById(
  id: string
): Promise<ProductDetail | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('products')
    .select(
      'id, title, description, price, unit, stock_quantity, is_visible, is_seasonal, ' +
        'product_photos(storage_path, display_order), ' +
        'profiles(id, full_name, phone, bio, cooperative, regions(province, locality))'
    )
    .eq('id', id)
    .single()
  return (data as unknown as ProductDetail) ?? null
})

export type Category = { id: string; slug: string; name: string; icon: string }

export async function listCategories(): Promise<Category[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('categories')
    .select('id, slug, name, icon')
    .order('name')
  return data ?? []
}

export const categoryBySlug = cache(async function categoryBySlug(
  slug: string
): Promise<Category | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('categories')
    .select('id, slug, name, icon')
    .eq('slug', slug)
    .single()
  return data ?? null
})

export async function productsByCategory(
  categoryId: string
): Promise<CatalogProduct[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('products')
    .select(PRODUCT_SELECT)
    .eq('is_visible', true)
    .eq('category_id', categoryId)
    .order('created_at', { ascending: false })
  return (data ?? []) as unknown as CatalogProduct[]
}

export type ProducerListItem = {
  id: string
  full_name: string
  cooperative: string | null
  regions: { province: string; locality: string } | null
}

export async function listProducers(): Promise<ProducerListItem[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('profiles')
    .select('id, full_name, cooperative, regions(province, locality)')
    .eq('onboarding_completed', true)
  const producers = (data ?? []) as unknown as ProducerListItem[]
  // No featured producers — shuffle for fairness (design spec §2).
  for (let i = producers.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[producers[i], producers[j]] = [producers[j], producers[i]]
  }
  return producers
}

export type ProducerProfile = {
  id: string
  full_name: string
  bio: string | null
  cooperative: string | null
  regions: { province: string; locality: string } | null
}

export const producerById = cache(async function producerById(
  id: string
): Promise<{ producer: ProducerProfile; products: CatalogProduct[] } | null> {
  const supabase = await createClient()
  const { data: producer } = await supabase
    .from('profiles')
    .select('id, full_name, bio, cooperative, regions(province, locality)')
    .eq('id', id)
    .eq('onboarding_completed', true)
    .single()
  if (!producer) return null
  const { data: products } = await supabase
    .from('products')
    .select(PRODUCT_SELECT)
    .eq('producer_id', id)
    .eq('is_visible', true)
    .order('created_at', { ascending: false })
  return {
    producer: producer as unknown as ProducerProfile,
    products: (products ?? []) as unknown as CatalogProduct[],
  }
})
