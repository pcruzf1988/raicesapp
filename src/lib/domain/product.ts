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
