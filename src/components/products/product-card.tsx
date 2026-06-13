'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  deriveAvailability,
  availabilityLabel,
  type Availability,
} from '@/lib/domain/product'
import { productService } from '@/lib/services/product.service'
import { publicPhotoUrl } from '@/lib/services/image.service'

export type ProductListItem = {
  id: string
  title: string
  price: number | null
  unit: string
  stock_quantity: number
  is_visible: boolean
  product_photos: { storage_path: string; display_order: number }[]
}

const badgeColor: Record<Availability, string> = {
  oculto: 'bg-raices-cacao/10 text-raices-cacao/70',
  agotado: 'bg-raices-terracotta/15 text-raices-terracotta',
  'ultimas-unidades': 'bg-raices-mustard/20 text-raices-cacao',
  disponible: 'bg-raices-olive/15 text-raices-olive',
}

export function ProductCard({
  product,
  onChanged,
}: {
  product: ProductListItem
  onChanged: () => void
}) {
  const [busy, setBusy] = useState(false)
  const availability = deriveAvailability(product)
  const cover = [...product.product_photos].sort(
    (a, b) => a.display_order - b.display_order
  )[0]

  async function run(action: () => Promise<void>) {
    setBusy(true)
    await action()
    setBusy(false)
    onChanged()
  }

  return (
    <div className="flex gap-3 rounded-lg border border-raices-wheat bg-white p-3">
      {cover ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={publicPhotoUrl(cover.storage_path)}
          alt={product.title}
          className="h-20 w-20 shrink-0 rounded-lg object-cover"
        />
      ) : (
        <div className="h-20 w-20 shrink-0 rounded-lg bg-raices-cream-soft" />
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <h3 className="truncate font-heading text-raices-cacao">
            {product.title}
          </h3>
          <span
            className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${badgeColor[availability]}`}
          >
            {availabilityLabel[availability]}
          </span>
        </div>
        <p className="text-sm text-raices-cacao/70">
          {product.price != null
            ? `$${product.price} / ${product.unit}`
            : `Consultar precio / ${product.unit}`}
        </p>

        <div className="mt-auto flex flex-wrap gap-3 pt-2 text-xs">
          {product.stock_quantity > 0 && (
            <button
              disabled={busy}
              onClick={() => run(() => productService.setStock(product.id, 0))}
              className="text-raices-terracotta disabled:opacity-50"
            >
              Marcar agotado
            </button>
          )}
          <button
            disabled={busy}
            onClick={() =>
              run(() =>
                productService.setVisibility(product.id, !product.is_visible)
              )
            }
            className="text-raices-cacao/80 disabled:opacity-50"
          >
            {product.is_visible ? 'Ocultar' : 'Mostrar'}
          </button>
          <Link
            href={`/productor/productos/${product.id}/editar`}
            className="text-raices-cacao/80"
          >
            Editar
          </Link>
          <button
            disabled={busy}
            onClick={() => {
              if (confirm('¿Eliminar este producto? No se puede deshacer.')) {
                run(() => productService.remove(product.id))
              }
            }}
            className="text-raices-terracotta disabled:opacity-50"
          >
            Eliminar
          </button>
        </div>
      </div>
    </div>
  )
}
