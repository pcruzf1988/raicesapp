// Pure order/cart logic: WhatsApp message, totals, and the analytics payload.
// No I/O so it can be unit-tested and reused by the cart store and UI.

export type OrderItem = {
  title: string
  unit: string
  price: number | null
  quantity: number
}

export type OrderDraft = {
  producerName: string
  items: OrderItem[]
  buyerName?: string
  buyerLocality?: string
  buyerProvince?: string
  deliveryAddress?: string
  notes?: string
}

// "$1.600" — Argentine thousands separator, deterministic (no locale/ICU).
function formatARS(n: number): string {
  return '$' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

export function cartTotal(items: OrderItem[]): number {
  return items.reduce(
    (sum, i) => (i.price != null ? sum + i.price * i.quantity : sum),
    0
  )
}

export function buildWhatsappMessage(draft: OrderDraft): string {
  const lines = draft.items.map((i) => {
    const right = i.price != null ? formatARS(i.price * i.quantity) : 'a consultar'
    return `• ${i.quantity} ${i.unit} de ${i.title} — ${right}`
  })

  const total = cartTotal(draft.items)
  const totalText = total > 0 ? formatARS(total) : 'a consultar'

  const parts = [
    `¡Hola ${draft.producerName}! Te quiero hacer este pedido vía Raíces 🌱`,
    '',
    '📦 Pedido:',
    ...lines,
    '',
    `💰 Total: ${totalText}`,
  ]

  if (draft.buyerName) parts.push('', `👤 De: ${draft.buyerName}`)
  if (draft.deliveryAddress) parts.push(`📍 Dirección: ${draft.deliveryAddress}`)
  if (draft.notes) parts.push(`📝 Notas: ${draft.notes}`)

  parts.push('', 'Coordinamos por acá la entrega. ¡Gracias!')
  return parts.join('\n')
}

export function buildInquiryPayload(
  producerId: string,
  items: OrderItem[],
  buyer?: { buyerLocality?: string; buyerProvince?: string }
) {
  const allPriced = items.every((i) => i.price != null)
  return {
    producer_id: producerId,
    items_count: items.length,
    total_amount: allPriced ? cartTotal(items) : null,
    buyer_locality: buyer?.buyerLocality ?? null,
    buyer_province: buyer?.buyerProvince ?? null,
  }
}
