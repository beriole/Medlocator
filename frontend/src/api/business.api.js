import { api } from './client';

export const annoncesApi = {
  listPublic: () => api.get('/annonces').then((r) => r.data.annonces),
  listMine: () => api.get('/annonces/mine').then((r) => r.data.annonces),
  create: (body) => api.post('/annonces', body).then((r) => r.data.annonce),
  update: (id, body) => api.put(`/annonces/${id}`, body).then((r) => r.data.annonce),
  remove: (id) => api.delete(`/annonces/${id}`).then((r) => r.data),
  boost: (id, phone) => api.post(`/annonces/${id}/boost`, phone ? { phone } : {}).then((r) => r.data),
};

export const paiementsApi = {
  list: () => api.get('/paiements').then((r) => r.data),
  initier: (body) => api.post('/paiements/initier', body).then((r) => r.data),
  verifier: (id) => api.get(`/paiements/${id}/verifier`).then((r) => r.data),
};
