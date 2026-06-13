import imageCompression from 'browser-image-compression'
import { createClient } from '@/lib/supabase/client'

const COMPRESSION_OPTIONS = {
  maxSizeMB: 0.8,
  maxWidthOrHeight: 1600,
  useWebWorker: true,
}

export type UploadResult =
  | { ok: true; path: string }
  | { ok: false; error: string }

export async function compressImage(file: File): Promise<File> {
  return imageCompression(file, COMPRESSION_OPTIONS)
}

// Uploads one photo to product-photos at {producerId}/{productId}/{uuid}.{ext}.
// The path prefix is what the storage RLS policy checks against auth.uid().
export async function uploadProductPhoto(
  producerId: string,
  productId: string,
  file: File
): Promise<UploadResult> {
  const supabase = createClient()
  const compressed = await compressImage(file)
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase()
  const path = `${producerId}/${productId}/${crypto.randomUUID()}.${ext}`

  const { error } = await supabase.storage
    .from('product-photos')
    .upload(path, compressed, {
      contentType: compressed.type || 'image/jpeg',
      upsert: false,
    })

  if (error) return { ok: false, error: error.message }
  return { ok: true, path }
}

export async function deleteProductPhotos(paths: string[]): Promise<void> {
  if (paths.length === 0) return
  const supabase = createClient()
  await supabase.storage.from('product-photos').remove(paths)
}

export function publicPhotoUrl(path: string): string {
  const supabase = createClient()
  return supabase.storage.from('product-photos').getPublicUrl(path).data
    .publicUrl
}
