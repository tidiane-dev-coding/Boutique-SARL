import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Get user info to check role
    const userData = localStorage.getItem('user');
    const user = userData ? JSON.parse(userData) : null;
    
    // Add shopId to query params
    const selectedShopId = localStorage.getItem('selectedShopId');
    
    if (user?.role === 'admin') {
      // Admin can see all shops or filter by shopId
      // Only add shopId if it's not empty (empty string means "all shops")
      if (selectedShopId && selectedShopId !== '') {
        if (config.params !== undefined) {
          config.params = { ...config.params, shopId: selectedShopId };
        } else {
          config.params = { shopId: selectedShopId };
        }
      }
      // If selectedShopId is empty, don't add it (means "all shops" for admin)
    } else if (user?.role === 'employe' && user?.shop) {
      // Employees can only see their assigned shop
      // Force their shop ID, ignore any selectedShopId from localStorage
      const employeeShopId = user.shop._id || user.shop;
      if (config.params !== undefined) {
        config.params = { ...config.params, shopId: employeeShopId };
      } else {
        config.params = { shopId: employeeShopId };
      }
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

