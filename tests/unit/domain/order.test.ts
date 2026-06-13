import { describe, it, expect } from 'vitest'
import {
  cartTotal,
  buildWhatsappMessage,
  buildInquiryPayload,
  type OrderItem,
} from '@/lib/domain/order'

const items: OrderItem[] = [
  { title: 'Tomate cherry', unit: 'kg', price: 800, quantity: 2 },
  { title: 'Acelga', unit: 'atado', price: 400, quantity: 1 },
]

describe('cartTotal', () => {
  it('sums price * quantity for priced items', () => {
    expect(cartTotal(items)).toBe(2000)
  })

  it('ignores items without a price', () => {
    expect(
      cartTotal([...items, { title: 'Miel', unit: 'frasco', price: null, quantity: 1 }])
    ).toBe(2000)
  })
})

describe('buildWhatsappMessage', () => {
  it('includes producer, items with line totals, and grand total', () => {
    const msg = buildWhatsappMessage({ producerName: 'María', items })
    expect(msg).toContain('¡Hola María!')
    expect(msg).toContain('• 2 kg de Tomate cherry — $1.600')
    expect(msg).toContain('• 1 atado de Acelga — $400')
    expect(msg).toContain('Total: $2.000')
  })

  it('shows "a consultar" for items without price', () => {
    const msg = buildWhatsappMessage({
      producerName: 'Juan',
      items: [{ title: 'Miel', unit: 'frasco', price: null, quantity: 1 }],
    })
    expect(msg).toContain('• 1 frasco de Miel — a consultar')
  })

  it('only includes optional buyer lines when present', () => {
    const withName = buildWhatsappMessage({
      producerName: 'María',
      items,
      buyerName: 'Pedro',
    })
    expect(withName).toContain('De: Pedro')
    const withoutName = buildWhatsappMessage({ producerName: 'María', items })
    expect(withoutName).not.toContain('De:')
  })
})

describe('buildInquiryPayload', () => {
  it('builds an analytics-only payload with item count and total', () => {
    const payload = buildInquiryPayload('prod-1', items, {
      buyerLocality: 'Tilcara',
      buyerProvince: 'Jujuy',
    })
    expect(payload).toMatchObject({
      producer_id: 'prod-1',
      items_count: 2,
      total_amount: 2000,
      buyer_locality: 'Tilcara',
      buyer_province: 'Jujuy',
    })
  })

  it('sets total_amount null when any item lacks a price', () => {
    const payload = buildInquiryPayload('prod-2', [
      ...items,
      { title: 'Miel', unit: 'frasco', price: null, quantity: 1 },
    ])
    expect(payload.total_amount).toBeNull()
    expect(payload.items_count).toBe(3)
  })
})
