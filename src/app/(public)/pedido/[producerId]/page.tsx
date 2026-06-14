'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { useCartStore } from '@/lib/stores/cart.store'
import {
  cartTotal,
  buildWhatsappMessage,
  buildInquiryPayload,
} from '@/lib/domain/order'
import { recordInquiry } from '@/lib/services/inquiry.service'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

function formatARS(n: number) {
  return '$' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

export default function PedidoPage() {
  const { producerId } = useParams<{ producerId: string }>()
  const cart = useCartStore((s) => s.carts[producerId])
  const updateQuantity = useCartStore((s) => s.updateQuantity)
  const setBuyerInfo = useCartStore((s) => s.setBuyerInfo)

  // Zustand persist hydrates from localStorage on the client only — render after
  // mount to avoid an SSR/client mismatch.
  const [mounted, setMounted] = useState(false)
  const [buyerName, setBuyerName] = useState('')
  const [buyerLocality, setBuyerLocality] = useState('')
  const [buyerProvince, setBuyerProvince] = useState('')
  const [deliveryAddress, setDeliveryAddress] = useState('')
  const [notes, setNotes] = useState('')

  useEffect(() => setMounted(true), [])
  useEffect(() => {
    if (cart) {
      setBuyerName(cart.buyerName ?? '')
      setBuyerLocality(cart.buyerLocality ?? '')
      setBuyerProvince(cart.buyerProvince ?? '')
      setDeliveryAddress(cart.deliveryAddress ?? '')
      setNotes(cart.notes ?? '')
    }
    // Only seed once when the cart first becomes available.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted])

  if (!mounted) return null

  if (!cart || cart.items.length === 0) {
    return (
      <main className="min-h-screen bg-raices-cream px-4 py-10 text-center">
        <p className="text-raices-cacao/70">Tu pedido está vacío.</p>
        <Link href="/" className="mt-3 inline-block text-raices-terracotta underline">
          Volver al inicio
        </Link>
      </main>
    )
  }

  const total = cartTotal(cart.items)

  async function handleSend() {
    if (!cart) return
    setBuyerInfo(producerId, {
      buyerName,
      buyerLocality,
      buyerProvince,
      deliveryAddress,
      notes,
    })
    await recordInquiry(
      buildInquiryPayload(producerId, cart.items, {
        buyerLocality: buyerLocality || undefined,
        buyerProvince: buyerProvince || undefined,
      })
    )
    const message = buildWhatsappMessage({
      producerName: cart.producerName,
      items: cart.items,
      buyerName: buyerName || undefined,
      deliveryAddress: deliveryAddress || undefined,
      notes: notes || undefined,
    })
    const phone = cart.producerWhatsapp.replace(/\D/g, '')
    window.location.href = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
  }

  return (
    <main className="min-h-screen bg-raices-cream px-4 py-6">
      <h1 className="mb-1 font-heading text-2xl text-raices-cacao">Tu pedido</h1>
      <p className="mb-4 text-sm text-raices-cacao/60">
        a {cart.producerName}
      </p>

      <div className="space-y-2">
        {cart.items.map((item) => (
          <div
            key={item.productId}
            className="flex items-center gap-3 rounded-lg border border-raices-wheat bg-white p-3"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-raices-cacao">{item.title}</p>
              <p className="text-sm text-raices-cacao/60">
                {item.price != null
                  ? `${formatARS(item.price * item.quantity)} (${item.quantity} ${item.unit})`
                  : `${item.quantity} ${item.unit} · a consultar`}
              </p>
            </div>
            <div className="flex items-center rounded-lg border border-raices-wheat">
              <button
                aria-label="Restar"
                onClick={() =>
                  updateQuantity(producerId, item.productId, item.quantity - 1)
                }
                className="px-3 py-1 text-raices-cacao"
              >
                −
              </button>
              <span className="min-w-6 text-center text-sm text-raices-cacao">
                {item.quantity}
              </span>
              <button
                aria-label="Sumar"
                onClick={() =>
                  updateQuantity(producerId, item.productId, item.quantity + 1)
                }
                className="px-3 py-1 text-raices-cacao"
              >
                +
              </button>
            </div>
          </div>
        ))}
      </div>

      <p className="mt-3 text-right font-heading text-lg text-raices-cacao">
        Total: {total > 0 ? formatARS(total) : 'a consultar'}
      </p>

      <div className="mt-6 space-y-3">
        <h2 className="font-heading text-raices-cacao">Tus datos (opcional)</h2>
        <div>
          <Label htmlFor="buyerName">Nombre</Label>
          <Input
            id="buyerName"
            value={buyerName}
            onChange={(e) => setBuyerName(e.target.value)}
          />
        </div>
        <div className="flex gap-3">
          <div className="flex-1">
            <Label htmlFor="buyerLocality">Localidad</Label>
            <Input
              id="buyerLocality"
              value={buyerLocality}
              onChange={(e) => setBuyerLocality(e.target.value)}
            />
          </div>
          <div className="flex-1">
            <Label htmlFor="buyerProvince">Provincia</Label>
            <Input
              id="buyerProvince"
              value={buyerProvince}
              onChange={(e) => setBuyerProvince(e.target.value)}
            />
          </div>
        </div>
        <div>
          <Label htmlFor="deliveryAddress">Dirección de entrega</Label>
          <Input
            id="deliveryAddress"
            value={deliveryAddress}
            onChange={(e) => setDeliveryAddress(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="notes">Notas</Label>
          <Input
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
      </div>

      <Button size="lg" className="mt-6 w-full" onClick={handleSend}>
        Enviar pedido por WhatsApp
      </Button>
    </main>
  )
}
