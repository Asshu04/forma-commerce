
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product, CartItem } from "@/types/product";

interface CartState {
  items: CartItem[];

  addItem: (product: Product) => void;
  removeItem: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;

  getTotalItems: () => number;
  getSubtotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product) => {
        if (!product.active || product.stock <= 0) return;

        set((state) => {
          const existing = state.items.find(
            (item) => item.product.id === product.id
          );

          if (existing) {
            return {
              items: state.items.map((item) =>
                item.product.id === product.id
                  ? {
                      product,
                      quantity: Math.min(
                        item.quantity + 1,
                        product.stock,
                        20
                      ),
                    }
                  : item
              ),
            };
          }

          return {
            items: [
              ...state.items,
              { product, quantity: 1 },
            ],
          };
        });
      },

      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter(
            (item) => item.product.id !== productId
          ),
        })),

      updateQuantity: (productId, quantity) => {
        if (!Number.isFinite(quantity)) return;

        set((state) => ({
          items: state.items.map((item) =>
            item.product.id === productId
              ? {
                  ...item,
                  quantity: Math.max(
                    1,
                    Math.min(
                      Math.trunc(quantity),
                      item.product.stock,
                      20
                    )
                  ),
                }
              : item
          ),
        }));
      },

      clearCart: () => set({ items: [] }),

      getTotalItems: () =>
        get().items.reduce(
          (total, item) => total + item.quantity,
          0
        ),

      getSubtotal: () =>
        get().items.reduce(
          (total, item) =>
            total + item.product.price * item.quantity,
          0
        ),
    }),
    {
      name: "forma-cart-v2",
      partialize: (state) => ({
        items: state.items,
      }),
    }
  )
);
