import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

export const googleLogin = (token) => api.post('/auth/google', { token });
export const manualLogin = (email, password) => api.post('/auth/login', { email, password });
export const register = (name, email, password) => api.post('/auth/register', { name, email, password });
export const getProducts = () => api.get('/products');
export const getLowStockProducts = () => api.get('/products/low-stock');
export const addProduct = (product) => api.post('/products/add', product);
export const updateProduct = (id, product) => api.put(`/products/${id}`, product);
export const deleteProduct = (id) => api.delete(`/products/${id}`);
export const restockProduct = (id, quantity) => api.patch(`/products/${id}/restock`, { quantity });

// Sales endpoints
export const getSales = () => api.get('/sales');
export const getMonthlySales = (month, year) => api.get(`/sales/monthly?month=${month}&year=${year}`);
export const addSale = (saleData) => api.post('/sales', saleData);
export const deleteSale = (id) => api.delete(`/sales/${id}`);

// Placeholder endpoints (need backend implementation if not mocked in context)
export const getDashboardStats = () => api.get('/dashboard/stats');
export const addPurchase = (purchaseData) => api.post('/purchases', purchaseData);
export const getInventory = () => api.get('/inventory');

export default api;
