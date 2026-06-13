import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { OrderItem } from '@/lib/domain/order'

export type CartItem = OrderItem & {
  productId: string
  photoUrl: string | null
}

export type ProducerCart = {
  producerId: string
  producerName: string
  producerWhatsapp: string
  items: CartItem[]
  buyerName?: string
  buyerLocality?: string
  buyerProvince?: string
  deliveryAddress?: string
  notes?: string
  updatedAt: string
}

type BuyerInfo = Partial<
  Pick<
    ProducerCart,
    'buyerName' | 'buyerLocality' | 'buyerProvince' | 'deliveryAddress' | 'notes'
  >
>

type AddArgs = {
  producerId: string
  producerName: string
  producerWhatsapp: string
  item: CartItem
}

type CartState = {
  // One cart per producer (orders close 1:1 with a producer over WhatsApp).
  carts: Record<string, ProducerCart>
  addItem: (args: AddArgs) => void
  updateQuantity: (
    producerId: string,
    productId: string,
    quantity: number
  ) => void
  removeItem: (producerId: string, productId: string) => void
  setBuyerInfo: (producerId: string, info: BuyerInfo) => void
  clearCart: (producerId: string) => void
}

const now = () => new Date().toISOString()

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      carts: {},

      addItem: ({ producerId, producerName, producerWhatsapp, item }) =>
        set((state) => {
          const base: ProducerCart = state.carts[producerId] ?? {
            producerId,
            producerName,
            producerWhatsapp,
            items: [],
            updatedAt: now(),
          }
          const items = [...base.items]
          const idx = items.findIndex((i) => i.productId === item.productId)
          if (idx >= 0) {
            items[idx] = {
              ...items[idx],
              quantity: items[idx].quantity + item.quantity,
            }
          } else {
            items.push(item)
          }
          return {
            carts: {
              ...state.carts,
              [producerId]: {
                ...base,
                producerName,
                producerWhatsapp,
                items,
                updatedAt: now(),
              },
            },
          }
        }),

      updateQuantity: (producerId, productId, quantity) =>
        set((state) => {
          const cart = state.carts[producerId]
          if (!cart) return state
          const items =
            quantity <= 0
              ? cart.items.filter((i) => i.productId !== productId)
              : cart.items.map((i) =>
                  i.productId === productId ? { ...i, quantity } : i
                )
          if (items.length === 0) {
            const rest = { ...state.carts }
            delete rest[producerId]
            return { carts: rest }
          }
          return {
            carts: {
              ...state.carts,
              [producerId]: { ...cart, items, updatedAt: now() },
            },
          }
        }),

      removeItem: (producerId, productId) =>
        set((state) => {
          const cart = state.carts[producerId]
          if (!cart) return state
          const items = cart.items.filter((i) => i.productId !== productId)
          if (items.length === 0) {
            const rest = { ...state.carts }
            delete rest[producerId]
            return { carts: rest }
          }
          return {
            carts: {
              ...state.carts,
              [producerId]: { ...cart, items, updatedAt: now() },
            },
          }
        }),

      setBuyerInfo: (producerId, info) =>
        set((state) => {
          const cart = state.carts[producerId]
          if (!cart) return state
          return {
            carts: {
              ...state.carts,
              [producerId]: { ...cart, ...info, updatedAt: now() },
            },
          }
        }),

      clearCart: (producerId) =>
        set((state) => {
          const rest = { ...state.carts }
          delete rest[producerId]
          return { carts: rest }
        }),
    }),
    {
      name: 'raices-cart',
      storage: createJSONStorage(() => localStorage),
    }
  )
)
