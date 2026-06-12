import Link from 'next/link'
import { productPhotoUrl } from '@/lib/storage/url'
import {
  deriveAvailability,
  availabilityLabel,
  type Availability,
} from '@/lib/domain/product'
import type { CatalogProduct } from '@/lib/services/catalog.service'

const badgeColor: Record<Availability, string> = {
  oculto: 'bg-raices-cacao/10 text-raices-cacao/70',
  agotado: 'bg-raices-terracotta/15 text-raices-terracotta',
  'ultimas-unidades': 'bg-raices-mustard/20 text-raices-cacao',
  disponible: 'bg-raices-olive/15 text-raices-olive',
}

export function ConsumerProductCard({ product }: { product: CatalogProduct }) {
  const cover = [...product.product_photos].sort(
    (a, b) => a.display_order - b.display_order
  )[0]
  const availability = deriveAvailability(product)

  return (
    <Link
      href={`/productos/${product.id}`}
      className="block overflow-hidden rounded-lg border border-raices-wheat bg-white"
    >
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
      <div className="p-2">
        <div className="flex items-start justify-between gap-1">
          <h3 className="truncate text-sm font-medium text-raices-cacao">
            {product.title}
          </h3>
          {availability !== 'disponible' && (
            <span
              className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] ${badgeColor[availability]}`}
            >
              {availabilityLabel[availability]}
            </span>
          )}
        </div>
        <p className="text-sm text-raices-cacao/70">
          {product.price != null
            ? `$${product.price} / ${product.unit}`
            : `Consultar / ${product.unit}`}
        </p>
        {product.profiles && (
          <p className="truncate text-xs text-raices-cacao/50">
            {product.profiles.full_name}
          </p>
        )}
      </div>
    </Link>
  )
}
