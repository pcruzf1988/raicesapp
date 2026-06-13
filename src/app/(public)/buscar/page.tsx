'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Input } from '@/components/ui/input'
import { ConsumerProductCard } from '@/components/consumer/product-card'
import type { CatalogProduct } from '@/lib/services/catalog.service'

const PRODUCT_SELECT =
  'id, title, price, unit, stock_quantity, is_visible, is_seasonal, created_at, ' +
  'product_photos(storage_path, display_order), profiles(id, full_name)'

export default function BuscarPage() {
  const [q, setQ] = useState('')
  const [results, setResults] = useState<CatalogProduct[]>([])
  const [searched, setSearched] = useState(false)

  useEffect(() => {
    const term = q.trim()
    if (term.length < 2) {
      setResults([])
      setSearched(false)
      return
    }
    const handle = setTimeout(async () => {
      const supabase = createClient()
      const { data } = await supabase
        .from('products')
        .select(PRODUCT_SELECT)
        .eq('is_visible', true)
        .ilike('title', `%${term}%`)
        .limit(30)
      setResults((data ?? []) as unknown as CatalogProduct[])
      setSearched(true)
    }, 300)
    return () => clearTimeout(handle)
  }, [q])

  return (
    <main className="min-h-screen bg-raices-cream px-4 py-6">
      <h1 className="mb-4 font-heading text-2xl text-raices-cacao">Buscar</h1>
      <Input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Tomate, miel, acelga…"
        autoFocus
      />
      <div className="mt-4">
        {searched && results.length === 0 ? (
          <p className="text-sm text-raices-cacao/60">
            No encontramos productos para “{q}”.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {results.map((p) => (
              <ConsumerProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
