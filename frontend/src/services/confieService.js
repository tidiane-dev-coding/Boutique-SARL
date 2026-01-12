import api from './api';

export const confieService = {
  getAll: (params) => api.get('/confie', { params }),
  getById: (id) => api.get(`/confie/${id}`),
  create: (data) => api.post('/confie', data),
  addVersement: (id, data) => api.post(`/confie/${id}/versement`, data),
  update: (id, data) => api.put(`/confie/${id}`, data),
  delete: (id) => api.delete(`/confie/${id}`),
  generateVersementPDF: (id, versementIndex) => {
    return api.get(`/confie/${id}/versement/${versementIndex}/pdf`, {
      responseType: 'blob'
    });
  }
};

