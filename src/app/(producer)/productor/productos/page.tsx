'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { productService } from '@/lib/services/product.service'
import {
  ProductCard,
  type ProductListItem,
} from '@/components/products/product-card'

export default function ProductosPage() {
  const [products, setProducts] = useState<ProductListItem[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    const data = await productService.listMine()
    setProducts(data as ProductListItem[])
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  return (
    <main className="min-h-screen bg-raices-cream px-6 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-heading text-2xl text-raices-cacao">Mis productos</h1>
        <Link
          href="/productor/productos/nuevo"
          className="rounded-lg bg-raices-terracotta px-4 py-2 text-sm font-medium text-raices-cream"
        >
          + Agregar
        </Link>
      </div>

      {loading ? (
        <p className="text-raices-cacao/70">Cargando…</p>
      ) : products.length === 0 ? (
        <p className="text-raices-cacao/70">
          Todavía no cargaste productos. Empezá con “+ Agregar”.
        </p>
      ) : (
        <div className="space-y-3">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} onChanged={load} />
          ))}
        </div>
      )}
    </main>
  )
}
