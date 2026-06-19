import { api } from './client';

export const adminApi = {
  listUsers: (params) => api.get('/admin/users', { params }).then((r) => r.data.users),
  pendingOperateurs: () => api.get('/admin/operateurs/pending').then((r) => r.data.users),
  validerOperateur: (id) => api.put(`/admin/operateurs/${id}/valider`).then((r) => r.data),
  setEtat: (id, etat) => api.put(`/admin/users/${id}/etat`, { etat }).then((r) => r.data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`).then((r) => r.data),
};
