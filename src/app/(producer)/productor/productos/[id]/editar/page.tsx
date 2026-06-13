'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { ProductForm } from '@/components/products/product-form'
import { productService } from '@/lib/services/product.service'
import type { ProductInput } from '@/lib/validators/product.schemas'

export default function EditarProductoPage() {
  const { id } = useParams<{ id: string }>()
  const [loaded, setLoaded] = useState(false)
  const [initial, setInitial] = useState<Partial<ProductInput>>()
  const [photos, setPhotos] = useState<string[]>([])

  useEffect(() => {
    productService.getById(id).then((p) => {
      if (p) {
        setInitial({
          title: p.title,
          category_id: p.category_id,
          unit: p.unit,
          description: p.description ?? '',
          price: p.price,
          stock_quantity: p.stock_quantity,
          is_seasonal: p.is_seasonal,
          is_visible: p.is_visible,
        })
        setPhotos(
          (p.product_photos ?? []).map(
            (ph: { storage_path: string }) => ph.storage_path
          )
        )
      }
      setLoaded(true)
    })
  }, [id])

  return (
    <main className="min-h-screen bg-raices-cream px-6 py-8">
      <div className="mx-auto max-w-md">
        <h1 className="mb-6 font-heading text-2xl text-raices-cacao">
          Editar producto
        </h1>
        {loaded ? (
          <ProductForm
            mode="edit"
            productId={id}
            initialValues={initial}
            existingPhotos={photos}
          />
        ) : (
          <p className="text-raices-cacao/70">Cargando…</p>
        )}
      </div>
    </main>
  )
}
