import { describe, it, expect } from 'vitest'
import { deriveAvailability, buildProductInsert } from '@/lib/domain/product'

describe('buildProductInsert', () => {
  it('maps input to a products row stamped with producer_id', () => {
    const row = buildProductInsert('prod-1', {
      title: 'Tomates',
      category_id: 'cat-1',
      unit: 'kg',
      description: 'recién cosechados',
      price: 500,
      stock_quantity: 10,
      is_seasonal: true,
      is_visible: true,
    })
    expect(row).toMatchObject({
      producer_id: 'prod-1',
      title: 'Tomates',
      category_id: 'cat-1',
      unit: 'kg',
      price: 500,
      stock_quantity: 10,
      is_seasonal: true,
      is_visible: true,
      description: 'recién cosechados',
    })
  })

  it('coerces optional description and price to null', () => {
    const row = buildProductInsert('prod-2', {
      title: 'Miel',
      category_id: 'cat-2',
      unit: 'frasco 250g',
      price: null,
      stock_quantity: 0,
      is_seasonal: false,
      is_visible: false,
    })
    expect(row.description).toBeNull()
    expect(row.price).toBeNull()
  })
})

describe('deriveAvailability', () => {
  it('returns "oculto" when not visible, regardless of stock', () => {
    expect(deriveAvailability({ is_visible: false, stock_quantity: 10 })).toBe(
      'oculto'
    )
  })

  it('returns "agotado" when visible and stock is 0', () => {
    expect(deriveAvailability({ is_visible: true, stock_quantity: 0 })).toBe(
      'agotado'
    )
  })

  it('returns "ultimas-unidades" when visible and stock is 1..5', () => {
    expect(deriveAvailability({ is_visible: true, stock_quantity: 1 })).toBe(
      'ultimas-unidades'
    )
    expect(deriveAvailability({ is_visible: true, stock_quantity: 5 })).toBe(
      'ultimas-unidades'
    )
  })

  it('returns "disponible" when visible and stock is above 5', () => {
    expect(deriveAvailability({ is_visible: true, stock_quantity: 6 })).toBe(
      'disponible'
    )
  })
})
