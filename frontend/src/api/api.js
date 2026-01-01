
//axios of frontend part
import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
});

// Add token to requests
API.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('user'));
  if (user && user.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

// Auth APIs
export const login = (credentials) => API.post('/auth/login', credentials);
export const register = (userData) => API.post('/auth/register', userData);
export const getMe = () => API.get('/auth/me');
export const updateProfile = (data) => API.put('/auth/profile', data);
export const getAllUsers = () => API.get('/auth/users');

// Product APIs
export const getProducts = (params) => API.get('/products', { params });
export const getProductById = (id) => API.get(`/products/${id}`);
export const createProduct = (data) => API.post('/products', data);
export const updateProduct = (id, data) => API.put(`/products/${id}`, data);
export const deleteProduct = (id) => API.delete(`/products/${id}`);
export const getLowStockProducts = () => API.get('/products/alerts/low-stock');

// Supplier APIs
export const getSuppliers = (params) => API.get('/suppliers', { params });
export const getSupplierById = (id) => API.get(`/suppliers/${id}`);
export const createSupplier = (data) => API.post('/suppliers', data);
export const updateSupplier = (id, data) => API.put(`/suppliers/${id}`, data);
export const deleteSupplier = (id) => API.delete(`/suppliers/${id}`);

// Sale APIs
export const getSales = (params) => API.get('/sales', { params });
export const getSaleById = (id) => API.get(`/sales/${id}`);
export const createSale = (data) => API.post('/sales', data);
export const updateSale = (id, data) => API.put(`/sales/${id}`, data);
export const deleteSale = (id) => API.delete(`/sales/${id}`);

// Report APIs
export const getDashboardStats = () => API.get('/reports/dashboard');
export const getSalesReport = (params) => API.get('/reports/sales', { params });
export const getInventoryReport = () => API.get('/reports/inventory');
export const getSupplierReport = () => API.get('/reports/suppliers');

export default API;
