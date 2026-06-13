'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useCartStore } from '@/lib/stores/cart.store'
import { Button } from '@/components/ui/button'

type Props = {
  productId: string
  title: string
  unit: string
  price: number | null
  photoUrl: string | null
  producerId: string
  producerName: string
  producerWhatsapp: string
  available: boolean
}

export function AddToCart(props: Props) {
  const addItem = useCartStore((s) => s.addItem)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)

  if (!props.available) {
    return (
      <p className="rounded-lg bg-raices-terracotta/10 p-3 text-center text-sm text-raices-terracotta">
        Este producto no está disponible por ahora.
      </p>
    )
  }

  function handleAdd() {
    addItem({
      producerId: props.producerId,
      producerName: props.producerName,
      producerWhatsapp: props.producerWhatsapp,
      item: {
        productId: props.productId,
        title: props.title,
        unit: props.unit,
        price: props.price,
        quantity: qty,
        photoUrl: props.photoUrl,
      },
    })
    setAdded(true)
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-4">
        <div className="flex items-center rounded-lg border border-raices-wheat bg-white">
          <button
            type="button"
            aria-label="Restar"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="px-4 py-2 text-lg text-raices-cacao"
          >
            −
          </button>
          <span className="min-w-8 text-center text-raices-cacao">{qty}</span>
          <button
            type="button"
            aria-label="Sumar"
            onClick={() => setQty((q) => q + 1)}
            className="px-4 py-2 text-lg text-raices-cacao"
          >
            +
          </button>
        </div>
        <span className="text-sm text-raices-cacao/70">{props.unit}</span>
      </div>

      <Button type="button" size="lg" className="w-full" onClick={handleAdd}>
        Agregar al pedido
      </Button>

      {added && (
        <p className="text-center text-sm text-raices-olive">
          ✓ En tu pedido ·{' '}
          <Link
            href={`/pedido/${props.producerId}`}
            className="underline"
          >
            Ver pedido
          </Link>
        </p>
      )}
    </div>
  )
}
