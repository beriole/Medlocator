import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authApi } from '../api/auth.api';

// Store global d'authentification (utilisateur + tokens).
export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,

      // Enregistre la session et place les tokens dans localStorage
      // (lus par l'interceptor Axios).
      _setSession: ({ user, accessToken, refreshToken }) => {
        if (accessToken) localStorage.setItem('accessToken', accessToken);
        if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
        set({ user, isAuthenticated: !!user });
      },

      login: async (credentials) => {
        const data = await authApi.login(credentials);
        get()._setSession(data);
        return data.user;
      },

      register: async (payload) => {
        const data = await authApi.register(payload);
        // Un opérateur n'obtient pas de session (compte en attente de validation).
        if (data.accessToken) get()._setSession(data);
        return data;
      },

      logout: async () => {
        const refreshToken = localStorage.getItem('refreshToken');
        try {
          if (refreshToken) await authApi.logout(refreshToken);
        } catch {
          /* on ignore : on déconnecte localement quoi qu'il arrive */
        }
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        set({ user: null, isAuthenticated: false });
      },

      // Resynchronise le profil depuis le serveur (au montage de l'app).
      hydrate: async () => {
        if (!localStorage.getItem('accessToken')) return;
        try {
          const { user } = await authApi.me();
          set({ user, isAuthenticated: true });
        } catch {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          set({ user: null, isAuthenticated: false });
        }
      },
    }),
    { name: 'medlocator-auth', partialize: (s) => ({ user: s.user, isAuthenticated: s.isAuthenticated }) }
  )
);

// Redirige selon le rôle après connexion.
export function dashboardPath(role) {
  return role === 'admin' ? '/admin' : role === 'operateur' ? '/operateur' : '/patient';
}
