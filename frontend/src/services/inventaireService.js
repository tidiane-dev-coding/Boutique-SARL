import api from './api';

export const inventaireService = {
  getAll: (params) => api.get('/inventaire', { params }),
  getById: (id) => api.get(`/inventaire/${id}`),
  create: (data) => api.post('/inventaire', data),
  getCurrentStock: () => api.get('/inventaire/current-stock')
};

