import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { productById } from '@/lib/services/catalog.service'
import { productPhotoUrl } from '@/lib/storage/url'
import { deriveAvailability, availabilityLabel } from '@/lib/domain/product'
import { AddToCart } from '@/components/consumer/add-to-cart'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const product = await productById(id)
  if (!product) return { title: 'Producto' }
  const cover = product.product_photos[0]
  return {
    title: product.title,
    description:
      product.description ??
      `${product.title} de ${product.profiles?.full_name ?? 'un productor de Raíces'}.`,
    openGraph: {
      title: product.title,
      images: cover ? [productPhotoUrl(cover.storage_path)] : undefined,
    },
  }
}

export default async function ProductoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const product = await productById(id)
  if (!product || !product.is_visible) notFound()

  const photos = [...product.product_photos].sort(
    (a, b) => a.display_order - b.display_order
  )
  const cover = photos[0]
  const availability = deriveAvailability(product)
  const producer = product.profiles

  return (
    <main className="min-h-screen bg-raices-cream pb-8">
      <div className="aspect-square bg-raices-cream-soft">
        {cover && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={productPhotoUrl(cover.storage_path)}
            alt={product.title}
            className="h-full w-full object-cover"
          />
        )}
      </div>
      {photos.length > 1 && (
        <div className="flex gap-2 overflow-x-auto p-2">
          {photos.map((p) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={p.storage_path}
              src={productPhotoUrl(p.storage_path)}
              alt={product.title}
              className="h-16 w-16 shrink-0 rounded-lg object-cover"
            />
          ))}
        </div>
      )}

      <div className="space-y-5 px-4 py-4">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h1 className="font-heading text-2xl text-raices-cacao">
              {product.title}
            </h1>
            <span className="shrink-0 rounded-full bg-raices-cream-soft px-2 py-0.5 text-xs text-raices-cacao/70">
              {availabilityLabel[availability]}
            </span>
          </div>
          <p className="mt-1 text-lg text-raices-cacao">
            {product.price != null
              ? `$${product.price} / ${product.unit}`
              : `Consultar precio / ${product.unit}`}
          </p>
        </div>

        {product.description && (
          <p className="text-raices-cacao/80">{product.description}</p>
        )}

        {producer && (
          <Link
            href={`/productores/${producer.id}`}
            className="block rounded-lg border border-raices-wheat bg-white p-3"
          >
            <p className="font-heading text-raices-cacao">
              {producer.full_name}
            </p>
            {producer.regions && (
              <p className="text-sm text-raices-cacao/60">
                {producer.regions.locality}, {producer.regions.province}
              </p>
            )}
          </Link>
        )}

        {producer && (
          <AddToCart
            productId={product.id}
            title={product.title}
            unit={product.unit}
            price={product.price}
            photoUrl={cover ? productPhotoUrl(cover.storage_path) : null}
            producerId={producer.id}
            producerName={producer.full_name}
            producerWhatsapp={producer.phone}
            available={product.stock_quantity > 0}
          />
        )}
      </div>
    </main>
  )
}
