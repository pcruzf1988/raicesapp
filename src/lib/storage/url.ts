// Public Storage URL for a product photo. Pure and dependency-free so it works
// in both server and client components (the bucket is public; the URL is
// deterministic, no network call needed).
export function productPhotoUrl(path: string): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL
  return `${base}/storage/v1/object/public/product-photos/${path}`
}
