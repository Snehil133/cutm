import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const compute = (items) => {
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  return { subtotal, shipping_fee: items.length ? 50 : 0, total: items.length ? subtotal + 50 : 0 };
};

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],

      // computed helpers
      get cartData() {
        const items = get().items;
        return { items, ...compute(items) };
      },

      addItem(product, quantity = 1) {
        set((s) => {
          const items = [...s.items];
          const idx = items.findIndex((i) => i.product_id === product.id);
          if (idx >= 0) {
            items[idx] = { ...items[idx], quantity: items[idx].quantity + quantity };
          } else {
            items.push({
              id: `${product.id}_${Date.now()}`,
              product_id: product.id,
              name: product.name,
              price: Number(product.price),
              image_url: product.image_url,
              unit_name: product.unit_name,
              quantity,
            });
          }
          return { items };
        });
      },

      updateItem(id, quantity) {
        set((s) => ({
          items: quantity <= 0
            ? s.items.filter((i) => i.id !== id)
            : s.items.map((i) => (i.id === id ? { ...i, quantity } : i)),
        }));
      },

      removeItem(id) {
        set((s) => ({ items: s.items.filter((i) => i.id !== id) }));
      },

      clearCart() {
        set({ items: [] });
      },
    }),
    { name: 'cutm-cart' }
  )
);
