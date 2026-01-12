import api from './api';

export const stockService = {
  getAll: (params) => api.get('/stock', { params }),
  createEntry: (data) => api.post('/stock/entree', data),
  createExit: (data) => api.post('/stock/sortie', data),
  clearStock: (shopId) => api.delete('/stock/clear-stock', { params: { shopId } }),
  clearEntries: (shopId) => api.delete('/stock/clear-entries', { params: { shopId } }),
  clearExits: (shopId) => api.delete('/stock/clear-exits', { params: { shopId } }),
  clearAllMovements: (shopId) => api.delete('/stock/clear-all', { params: { shopId } }),
  clearStockAll: () => api.delete('/stock/clear-stock-all'),
  clearEntriesAll: () => api.delete('/stock/clear-entries-all'),
  clearExitsAll: () => api.delete('/stock/clear-exits-all'),
  clearAllMovementsAll: () => api.delete('/stock/clear-all-shops')
};

