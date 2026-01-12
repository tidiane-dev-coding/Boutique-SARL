import api from './api';

export const fournisseurService = {
  getAll: (params) => api.get('/fournisseurs', { params }),
  getById: (id) => api.get(`/fournisseurs/${id}`),
  create: (data) => api.post('/fournisseurs', data),
  update: (id, data) => api.put(`/fournisseurs/${id}`, data),
  delete: (id) => api.delete(`/fournisseurs/${id}`),
  getHistory: (id) => api.get(`/fournisseurs/${id}/history`)
};

