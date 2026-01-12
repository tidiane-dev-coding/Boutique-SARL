import api from './api';

export const shopService = {
  getAll: async () => {
    const response = await api.get('/shops');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/shops/${id}`);
    return response.data;
  },

  create: async (shopData) => {
    const formData = new FormData();
    
    // Append all fields to FormData
    Object.keys(shopData).forEach(key => {
      if (key === 'logo' && shopData[key] instanceof File) {
        formData.append('logo', shopData[key]);
      } else if (key !== 'logo') {
        formData.append(key, shopData[key]);
      }
    });
    
    const response = await api.post('/shops', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  update: async (id, shopData) => {
    const formData = new FormData();
    
    // Append all fields to FormData
    Object.keys(shopData).forEach(key => {
      if (key === 'logo' && shopData[key] instanceof File) {
        formData.append('logo', shopData[key]);
      } else if (key !== 'logo') {
        formData.append(key, shopData[key]);
      }
    });
    
    const response = await api.put(`/shops/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/shops/${id}`);
    return response.data;
  }
};

