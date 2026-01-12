import api from './api';

export const settingsService = {
  getAll: () => api.get('/settings'),
  update: (data) => api.put('/settings', data)
};

