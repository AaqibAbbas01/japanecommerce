"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"

export type CartItem = {
  productId: number
  slug: string
  nameEn: string
  nameJa: string
  image: string
  price: number
  quantity: number
  size?: string
  color?: string
  maxStock: number
}

type CartState = {
  items: CartItem[]
  isOpen: boolean
  addItem: (item: CartItem) => void
  removeItem: (productId: number, size?: string, color?: string) => void
  updateQuantity: (productId: number, quantity: number, size?: string, color?: string) => void
  clearCart: () => void
  openCart: () => void
  closeCart: () => void
  toggleCart: () => void
  getTotal: () => number
  getItemCount: () => number
}

const matchKey = (a: CartItem, productId: number, size?: string, color?: string) =>
  a.productId === productId && a.size === size && a.color === color

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      addItem: (item) => {
        const existing = get().items.find((i) =>
          matchKey(i, item.productId, item.size, item.color)
        )
        if (existing) {
          const newQty = Math.min(existing.quantity + item.quantity, item.maxStock)
          set({
            items: get().items.map((i) =>
              matchKey(i, item.productId, item.size, item.color)
                ? { ...i, quantity: newQty }
                : i
            ),
          })
        } else {
          set({ items: [...get().items, item] })
        }
      },
      removeItem: (productId, size, color) => {
        set({
          items: get().items.filter((i) => !matchKey(i, productId, size, color)),
        })
      },
      updateQuantity: (productId, quantity, size, color) => {
        if (quantity < 1) {
          get().removeItem(productId, size, color)
          return
        }
        set({
          items: get().items.map((i) =>
            matchKey(i, productId, size, color)
              ? { ...i, quantity: Math.min(quantity, i.maxStock) }
              : i
          ),
        })
      },
      clearCart: () => set({ items: [] }),
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set({ isOpen: !get().isOpen }),
      getTotal: () =>
        get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
      getItemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
    }),
    { name: "ethnique-cart" }
  )
)
