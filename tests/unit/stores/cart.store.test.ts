import { describe, it, expect, beforeEach } from 'vitest'
import { useCartStore, type CartItem } from '@/lib/stores/cart.store'

const tomate: CartItem = {
  productId: 'p1',
  title: 'Tomate',
  unit: 'kg',
  price: 800,
  quantity: 1,
  photoUrl: null,
}

function add(item: CartItem) {
  useCartStore.getState().addItem({
    producerId: 'prod-1',
    producerName: 'María',
    producerWhatsapp: '+549388',
    item,
  })
}

describe('cart store', () => {
  beforeEach(() => useCartStore.setState({ carts: {} }))

  it('creates a producer cart on first add', () => {
    add(tomate)
    const cart = useCartStore.getState().carts['prod-1']
    expect(cart.producerName).toBe('María')
    expect(cart.items).toHaveLength(1)
  })

  it('merges quantity when adding the same product', () => {
    add(tomate)
    add({ ...tomate, quantity: 2 })
    expect(useCartStore.getState().carts['prod-1'].items[0].quantity).toBe(3)
  })

  it('removes the item (and empty cart) when quantity drops to 0', () => {
    add(tomate)
    useCartStore.getState().updateQuantity('prod-1', 'p1', 0)
    expect(useCartStore.getState().carts['prod-1']).toBeUndefined()
  })

  it('clears a cart', () => {
    add(tomate)
    useCartStore.getState().clearCart('prod-1')
    expect(useCartStore.getState().carts['prod-1']).toBeUndefined()
  })

  it('stores buyer info on the cart', () => {
    add(tomate)
    useCartStore.getState().setBuyerInfo('prod-1', { buyerName: 'Pedro' })
    expect(useCartStore.getState().carts['prod-1'].buyerName).toBe('Pedro')
  })
})
