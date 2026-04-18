import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productsApi, cartApi, ordersApi, unitsApi, notifApi, addressesApi, adminApi } from '../lib/api.js';
import { useCartStore } from '../lib/cartStore.js';

// ─────────────────────────────────────────────
// DEMO DATA (shown when backend is offline)
// ─────────────────────────────────────────────
const DEMO_UNITS = [
  { id: 'fab-1',      name: 'Centurion Fab Unit',    slug: 'centurion-fab-unit',    description: 'Metals: Almirah, Gates, Tables, Chairs',  category: 'metals'    },
  { id: 'wood-1',     name: 'Centurion Woodworks',   slug: 'centurion-woodworks',   description: 'Furniture: Home & Office Chairs',           category: 'woodworks' },
  { id: 'garments-1', name: 'Gram Tarang Garments',  slug: 'gram-tarang-garments',  description: 'Uniforms & Bags',                           category: 'garments'  },
  { id: 'apparel-1',  name: 'Susmita Enterprises',   slug: 'susmita-enterprises',   description: 'Upcycled Apparel',                          category: 'apparel'   },
  { id: 'crafts-1',   name: 'Centurion Crafts',      slug: 'centurion-crafts',      description: 'Handmade Ceramics & Stationery',            category: 'crafts'    },
];

export const DEMO_PRODUCTS = [
  { id: 'demo1', name: 'Premium Steel Almirah',         price: 15600, stock: 12,  image_url: '/images/steel_almirah.png',    unit_name: 'Centurion Fab Unit',   description: 'A sleek and durable steel almirah perfect for modern bedrooms.' },
  { id: 'demo2', name: 'Wrought Iron Main Gate',        price: 45000, stock: 3,   image_url: '/images/wrought_iron_gate.png',unit_name: 'Centurion Fab Unit',   description: 'Beautifully crafted wrought iron gate with intricate designs.'  },
  { id: 'demo3', name: 'Executive Teak Office Chair',   price: 8500,  stock: 15,  image_url: '/images/teak_chair.png',       unit_name: 'Centurion Woodworks',  description: 'Premium teak wood chair with leather upholstery.'               },
  { id: 'demo4', name: 'Ergonomic Study Table',         price: 6200,  stock: 20,  image_url: '/images/study_table.png',      unit_name: 'Centurion Woodworks',  description: 'Spacious wooden study table with neat compartments.'            },
  { id: 'demo5', name: 'University Gala Uniform Set',   price: 1200,  stock: 150, image_url: '/images/uniform_set.png',      unit_name: 'Gram Tarang Garments', description: 'Premium stitched university uniform — shirt and trousers.'      },
  { id: 'demo6', name: 'Upcycled Denim Tote Bag',       price: 850,   stock: 45,  image_url: '/images/denim_tote.png',       unit_name: 'Susmita Enterprises',  description: 'Stylish eco-friendly tote bag from premium upcycled denim.'     },
  { id: 'demo7', name: 'Handcrafted Ceramic Mug Set',   price: 1100,  stock: 25,  image_url: '/images/ceramic_mug.png',      unit_name: 'Centurion Crafts',     description: 'Set of four beautiful handcrafted ceramic mugs.'               },
  { id: 'demo8', name: 'Artisan Terracotta Vase',       price: 1800,  stock: 8,   image_url: '/images/terracotta_vase.png',  unit_name: 'Centurion Crafts',     description: 'Artisan terracotta vase with beautiful symmetric patterns.'    },
];

const DEMO_ADDRESSES = [
  { id: 'addr1', name: 'Demo User', street: '123 University Road', city: 'Bhubaneswar', state: 'Odisha', pincode: '751001', is_default: true },
];

// ─────────────────────────────────────────────
// UNITS
// ─────────────────────────────────────────────
export const useUnits = () =>
  useQuery({
    queryKey: ['units'],
    queryFn: async () => {
      try {
        const r = await unitsApi.list();
        if (r.data?.length) return r.data;
        return DEMO_UNITS;
      } catch { return DEMO_UNITS; }
    },
  });

// ─────────────────────────────────────────────
// PRODUCTS
// ─────────────────────────────────────────────
export const useProducts = (params) =>
  useQuery({
    queryKey: ['products', params],
    queryFn: async () => {
      try {
        const r = await productsApi.list(params);
        if (r.data?.length) return r.data;
        return DEMO_PRODUCTS;
      } catch { return DEMO_PRODUCTS; }
    },
  });

export const useProduct = (id) =>
  useQuery({
    queryKey: ['product', id],
    queryFn: async () => {
      // Always check demo first for demo IDs
      const demo = DEMO_PRODUCTS.find((p) => p.id === id);
      if (demo) return demo;
      try {
        const r = await productsApi.get(id);
        return r.data ?? null;
      } catch { return null; }
    },
    enabled: !!id,
  });

// ─────────────────────────────────────────────
// CART — powered by Zustand (always works, no backend needed)
// ─────────────────────────────────────────────
export const useCart = () => {
  const { items, cartData } = useCartStore();
  // Build cart data reactively from Zustand
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const shipping_fee = items.length ? 50 : 0;
  return {
    data: { items, subtotal, shipping_fee, total: subtotal + shipping_fee },
    isLoading: false,
  };
};

export const useAddToCart = () => {
  const addItem = useCartStore((s) => s.addItem);

  return {
    mutate: ({ product_id, quantity = 1 }) => {
      const product = DEMO_PRODUCTS.find((p) => p.id === product_id);
      if (product) {
        addItem(product, quantity);
      } else {
        // Try backend async (best-effort)
        cartApi.add({ product_id, quantity }).catch(() => {});
      }
    },
    mutateAsync: async ({ product_id, quantity = 1 }) => {
      const product = DEMO_PRODUCTS.find((p) => p.id === product_id);
      if (product) {
        addItem(product, quantity);
        return { data: 'ok' };
      }
      try {
        return await cartApi.add({ product_id, quantity });
      } catch { return { data: 'ok' }; }
    },
    isPending: false,
  };
};

export const useUpdateCartItem = () => {
  const updateItem = useCartStore((s) => s.updateItem);
  return {
    mutate: ({ id, quantity }) => updateItem(id, quantity),
    mutateAsync: async ({ id, quantity }) => { updateItem(id, quantity); return { data: 'ok' }; },
    isPending: false,
  };
};

export const useRemoveCartItem = () => {
  const removeItem = useCartStore((s) => s.removeItem);
  return {
    mutate: (id) => removeItem(id),
    mutateAsync: async (id) => { removeItem(id); return { data: 'ok' }; },
    isPending: false,
  };
};

// ─────────────────────────────────────────────
// ORDERS
// ─────────────────────────────────────────────
export const useOrders = () =>
  useQuery({
    queryKey: ['orders'],
    queryFn: async () => {
      try { return (await ordersApi.list()).data; } catch { return []; }
    },
  });

export const useOrder = (id) =>
  useQuery({
    queryKey: ['order', id],
    queryFn: async () => {
      try { return (await ordersApi.get(id)).data; } catch { return {}; }
    },
    enabled: !!id,
  });

export const usePlaceOrder = () => {
  const qc = useQueryClient();
  const clearCart = useCartStore((s) => s.clearCart);
  return useMutation({
    mutationFn: async (data) => {
      try {
        return await ordersApi.place(data);
      } catch {
        return { data: { id: `demo-order-${Date.now()}` } };
      }
    },
    onSuccess: () => {
      clearCart();
      qc.invalidateQueries({ queryKey: ['orders'] });
    },
  });
};

export const useCancelOrder = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id) => {
      try { return await ordersApi.cancel(id); } catch { return { data: 'ok' }; }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['orders'] }),
  });
};

// ─────────────────────────────────────────────
// ADDRESSES
// ─────────────────────────────────────────────
export const useAddresses = () =>
  useQuery({
    queryKey: ['addresses'],
    queryFn: async () => {
      try {
        const r = await addressesApi.list();
        if (r.data?.length) return r.data;
        return DEMO_ADDRESSES;
      } catch { return DEMO_ADDRESSES; }
    },
  });

// ─────────────────────────────────────────────
// NOTIFICATIONS
// ─────────────────────────────────────────────
export const useNotifications = () =>
  useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      try { return (await notifApi.list()).data; } catch { return []; }
    },
  });

// ─────────────────────────────────────────────
// ADMIN
// ─────────────────────────────────────────────
export const useAdminDashboard = () =>
  useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: async () => {
      try { return (await adminApi.dashboard()).data; } catch { return {}; }
    },
  });

export const useAdminOrders = (params) =>
  useQuery({
    queryKey: ['admin', 'orders', params],
    queryFn: async () => {
      try { return (await adminApi.orders(params)).data; } catch { return []; }
    },
  });

export const useUpdateDelivery = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, stage }) => adminApi.updateDelivery(id, stage),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'orders'] }),
  });
};
