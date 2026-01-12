import api from './api';

export const bonCommandeService = {
  getAll: (params) => api.get('/bons-commande', { params }),
  getById: (id) => api.get(`/bons-commande/${id}`),
  create: (data) => api.post('/bons-commande', data),
  updateStatus: (id, data) => api.put(`/bons-commande/${id}/status`, data),
  getPDF: (id) => api.get(`/bons-commande/${id}/pdf`, { responseType: 'blob' })
};

