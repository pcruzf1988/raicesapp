import { createClient } from '@/lib/supabase/client'
import { buildProductInsert } from '@/lib/domain/product'
import type { ProductInput } from '@/lib/validators/product.schemas'
import {
  uploadProductPhoto,
  deleteProductPhotos,
} from '@/lib/services/image.service'

export type MutationResult =
  | { ok: true; id: string }
  | { ok: false; error: string }

export const productService = {
  async listMine() {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return []
    const { data } = await supabase
      .from('products')
      .select('*, product_photos(storage_path, display_order)')
      .eq('producer_id', user.id)
      .order('created_at', { ascending: false })
    return data ?? []
  },

  async getById(id: string) {
    const supabase = createClient()
    const { data } = await supabase
      .from('products')
      .select('*, product_photos(storage_path, display_order)')
      .eq('id', id)
      .single()
    return data
  },

  async create(
    producerId: string,
    input: ProductInput,
    photos: File[]
  ): Promise<MutationResult> {
    const supabase = createClient()
    const { data: product, error } = await supabase
      .from('products')
      .insert(buildProductInsert(producerId, input))
      .select('id')
      .single()

    if (error || !product) {
      return { ok: false, error: error?.message ?? 'No se pudo crear el producto' }
    }

    for (let i = 0; i < photos.length; i++) {
      const upload = await uploadProductPhoto(producerId, product.id, photos[i])
      if (!upload.ok) return { ok: false, error: upload.error }
      const { error: photoError } = await supabase
        .from('product_photos')
        .insert({
          product_id: product.id,
          storage_path: upload.path,
          display_order: i,
        })
      if (photoError) return { ok: false, error: photoError.message }
    }

    return { ok: true, id: product.id }
  },

  async update(id: string, input: ProductInput): Promise<MutationResult> {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return { ok: false, error: 'Sesión expirada' }
    const { error } = await supabase
      .from('products')
      .update(buildProductInsert(user.id, input))
      .eq('id', id)
    return error ? { ok: false, error: error.message } : { ok: true, id }
  },

  async setVisibility(id: string, is_visible: boolean) {
    const supabase = createClient()
    await supabase.from('products').update({ is_visible }).eq('id', id)
  },

  async setStock(id: string, stock_quantity: number) {
    const supabase = createClient()
    await supabase.from('products').update({ stock_quantity }).eq('id', id)
  },

  async remove(id: string) {
    const supabase = createClient()
    const { data: photos } = await supabase
      .from('product_photos')
      .select('storage_path')
      .eq('product_id', id)
    await deleteProductPhotos((photos ?? []).map((p) => p.storage_path))
    // product_photos rows cascade-delete with the product.
    await supabase.from('products').delete().eq('id', id)
  },
}
