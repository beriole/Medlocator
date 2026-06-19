import { api } from './client';

export const rendezvousApi = {
  list: () => api.get('/rendezvous').then((r) => r.data.rendezvous),
  create: (body) => api.post('/rendezvous', body).then((r) => r.data.rendezvous),
  setStatut: (id, statut) => api.put(`/rendezvous/${id}/statut`, { statut }).then((r) => r.data.rendezvous),
  annuler: (id) => api.put(`/rendezvous/${id}/annuler`).then((r) => r.data.rendezvous),
};

export const demandesApi = {
  list: () => api.get('/demandes').then((r) => r.data.demandes),
  create: (body) => api.post('/demandes', body).then((r) => r.data.demande),
  update: (id, statut) => api.put(`/demandes/${id}`, { statut }).then((r) => r.data.demande),
  remove: (id) => api.delete(`/demandes/${id}`).then((r) => r.data),
};

export const commentairesApi = {
  listPublic: (params) => api.get('/commentaires', { params }).then((r) => r.data.commentaires),
  create: (body) => api.post('/commentaires', body).then((r) => r.data),
};

export const notificationsApi = {
  list: () => api.get('/notifications').then((r) => r.data),
  marquerLu: (id) => api.put(`/notifications/${id}/lu`).then((r) => r.data),
  marquerToutLu: () => api.put('/notifications/lues').then((r) => r.data),
};
