import api from './api';

export const bonLivraisonService = {
  getAll: (params) => api.get('/bons-livraison', { params }),
  getById: (id) => api.get(`/bons-livraison/${id}`),
  create: (data) => api.post('/bons-livraison', data),
  getPDF: (id) => api.get(`/bons-livraison/${id}/pdf`, { responseType: 'blob' })
};

