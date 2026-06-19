import axios from 'axios';

// Instance Axios partagée. Le token JWT est injecté via interceptor,
// et un 401 déclenche une tentative de refresh transparente.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshing = null;

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const refreshToken = localStorage.getItem('refreshToken');
    const isAuthCall = original?.url?.includes('/auth/');

    if (error.response?.status === 401 && refreshToken && !original._retry && !isAuthCall) {
      original._retry = true;
      try {
        // Une seule requête de refresh à la fois.
        refreshing =
          refreshing ||
          api.post('/auth/refresh', { refreshToken }).finally(() => {
            refreshing = null;
          });
        const { data } = await refreshing;
        localStorage.setItem('accessToken', data.accessToken);
        localStorage.setItem('refreshToken', data.refreshToken);
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(original);
      } catch {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/connexion';
      }
    }
    return Promise.reject(error);
  }
);
