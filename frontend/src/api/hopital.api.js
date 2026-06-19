import { api } from './client';

export const etablissementsApi = {
  list: (params) => api.get('/etablissements', { params }).then((r) => r.data.etablissements),
  detail: (id) => api.get(`/etablissements/${id}`).then((r) => r.data.etablissement),
  services: (id) => api.get(`/etablissements/${id}/services`).then((r) => r.data.services),
  adminList: () => api.get('/etablissements/admin/all').then((r) => r.data.etablissements),
  create: (body) => api.post('/etablissements', body).then((r) => r.data.etablissement),
  update: (id, body) => api.put(`/etablissements/${id}`, body).then((r) => r.data.etablissement),
  remove: (id) => api.delete(`/etablissements/${id}`).then((r) => r.data),
};

export const servicesApi = {
  create: (body) => api.post('/services', body).then((r) => r.data.service),
  update: (id, body) => api.put(`/services/${id}`, body).then((r) => r.data.service),
  setDisponibilite: (id, body) => api.put(`/services/${id}/disponibilite`, body).then((r) => r.data.service),
  remove: (id) => api.delete(`/services/${id}`).then((r) => r.data),
};

export const specialistesApi = {
  list: (params) => api.get('/specialistes', { params }).then((r) => r.data.specialistes),
  create: (body) => api.post('/specialistes', body).then((r) => r.data.specialiste),
  update: (id, body) => api.put(`/specialistes/${id}`, body).then((r) => r.data.specialiste),
  setStatut: (id, statut) => api.put(`/specialistes/${id}/statut`, { statut }).then((r) => r.data.specialiste),
  remove: (id) => api.delete(`/specialistes/${id}`).then((r) => r.data),
};

// Carte : établissements actifs + disponibilité agrégée + coordonnées.
export const carteApi = {
  etablissements: () => api.get('/etablissements/carte').then((r) => r.data.etablissements),
};
