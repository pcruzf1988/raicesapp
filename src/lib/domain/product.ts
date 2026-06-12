import type { ProductInput } from '@/lib/validators/product.schemas'

// Maps validated form input to a products table row. Pure (no I/O) so it can be
// unit-tested and reused by any surface.
export function buildProductInsert(producerId: string, input: ProductInput) {
  return {
    producer_id: producerId,
    title: input.title,
    description: input.description ?? null,
    category_id: input.category_id,
    price: input.price ?? null,
    unit: input.unit,
    stock_quantity: input.stock_quantity,
    is_seasonal: input.is_seasonal,
    is_visible: input.is_visible,
  }
}

// Availability is derived, never stored (see design spec §6.1). The thresholds
// live here so UI and any future surface agree on the same rules.
export type Availability =
  | 'oculto'
  | 'agotado'
  | 'ultimas-unidades'
  | 'disponible'

export function deriveAvailability(product: {
  is_visible: boolean
  stock_quantity: number
}): Availability {
  if (!product.is_visible) return 'oculto'
  if (product.stock_quantity === 0) return 'agotado'
  if (product.stock_quantity <= 5) return 'ultimas-unidades'
  return 'disponible'
}

export const availabilityLabel: Record<Availability, string> = {
  oculto: 'Oculto',
  agotado: 'Agotado',
  'ultimas-unidades': 'Últimas unidades',
  disponible: 'Disponible',
}
