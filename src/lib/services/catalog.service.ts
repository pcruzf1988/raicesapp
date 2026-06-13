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

export async function productById(id: string): Promise<ProductDetail | null> {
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
}
