import api from './api';

export const factureService = {
  getAll: (params) => api.get('/factures', { params }),
  getById: (id) => api.get(`/factures/${id}`),
  create: (data) => api.post('/factures', data),
  update: (id, data) => api.put(`/factures/${id}`, data),
  updatePayment: (id, data) => api.put(`/factures/${id}/payment`, data),
  delete: (id) => api.delete(`/factures/${id}`),
  getPDF: (id) => api.get(`/factures/${id}/pdf`, { responseType: 'blob' })
};

