import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api',
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cutm_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('cutm_token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ── Auth
export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login:    (data) => api.post('/auth/login', data),
  me:       ()     => api.get('/auth/me'),
};

// ── Units
export const unitsApi = {
  list: () => api.get('/units'),
};

// ── Products
export const productsApi = {
  list:   (params) => api.get('/products', { params }),
  get:    (id)     => api.get(`/products/${id}`),
  create: (data)   => api.post('/products', data),
  update: (id, d)  => api.put(`/products/${id}`, d),
};

// ── Cart
export const cartApi = {
  get:    ()           => api.get('/cart'),
  add:    (data)       => api.post('/cart', data),
  update: (id, data)   => api.put(`/cart/${id}`, data),
  remove: (id)         => api.delete(`/cart/${id}`),
  clear:  ()           => api.delete('/cart'),
};

// ── Orders
export const ordersApi = {
  place:  (data)   => api.post('/orders', data),
  list:   ()       => api.get('/orders'),
  get:    (id)     => api.get(`/orders/${id}`),
  cancel: (id)     => api.post(`/orders/${id}/cancel`),
};

// ── Addresses
export const addressesApi = {
  list:   ()     => api.get('/addresses'),
  create: (data) => api.post('/addresses', data),
};

// ── Notifications
export const notifApi = {
  list:    ()   => api.get('/notifications'),
  markRead:(id) => api.put(`/notifications/${id}/read`),
};

// ── Admin
export const adminApi = {
  dashboard:       ()           => api.get('/admin/dashboard'),
  orders:          (params)     => api.get('/admin/orders', { params }),
  updateDelivery:  (id, stage)  => api.put(`/admin/orders/${id}/delivery`, { stage }),
};
