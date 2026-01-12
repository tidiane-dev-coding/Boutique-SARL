import api from './api';

export const depenseService = {
  getAll: (params) => api.get('/depenses', { params }),
  getById: (id) => api.get(`/depenses/${id}`),
  create: (data) => api.post('/depenses', data),
  update: (id, data) => api.put(`/depenses/${id}`, data),
  delete: (id) => api.delete(`/depenses/${id}`),
  getCategories: () => api.get('/depenses/categories/list')
};

