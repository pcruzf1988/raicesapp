import { describe, it, expect } from 'vitest'
import { deriveAvailability } from '@/lib/domain/product'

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
