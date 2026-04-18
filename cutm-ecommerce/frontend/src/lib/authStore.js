import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authApi } from '../lib/api.js';

export const useAuthStore = create(
  persist(
    (set) => ({
      user:  null,
      token: null,

      login: async (credentials) => {
        const { data } = await authApi.login(credentials);
        localStorage.setItem('cutm_token', data.token);
        set({ user: data.user, token: data.token });
        return data;
      },

      register: async (payload) => {
        const { data } = await authApi.register(payload);
        localStorage.setItem('cutm_token', data.token);
        set({ user: data.user, token: data.token });
        return data;
      },

      logout: () => {
        localStorage.removeItem('cutm_token');
        set({ user: null, token: null });
      },

      setUser: (user) => set({ user }),
    }),
    { name: 'cutm-auth', partialize: (s) => ({ user: s.user, token: s.token }) }
  )
);
