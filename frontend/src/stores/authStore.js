import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Store global d'authentification (utilisateur + tokens).
// Sera connecté aux endpoints /api/auth en Phase 1.
export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,

      setSession: ({ user, accessToken }) => {
        if (accessToken) localStorage.setItem('accessToken', accessToken);
        set({ user, accessToken, isAuthenticated: !!user });
      },

      logout: () => {
        localStorage.removeItem('accessToken');
        set({ user: null, accessToken: null, isAuthenticated: false });
      },
    }),
    { name: 'medlocator-auth' }
  )
);
