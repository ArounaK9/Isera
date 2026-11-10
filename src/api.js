import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL + '/api' : '/api';

// ─── Instance publique (sans token) ───
const publicApi = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
});

// ─── Instance admin (avec token) ───
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
});

api.interceptors.request.use(config => {
  const token = localStorage.getItem('maisonkay_admin_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('maisonkay_admin_token');
      window.location.href = '/admin/login';
    }
    return Promise.reject(err);
  }
);

// ─── AUTH ───
export const authApi = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  me: () => api.get('/auth/me'),
  changePassword: (data) => api.post('/auth/change-password', data),
};

// ─── PRODUCTS ───
export const productsApi = {
  list: (params) => publicApi.get('/products', { params }),
  listAdmin: (params) => api.get('/products', { params }),
  get: (id) => publicApi.get(`/products/${id}`),
  create: (formData) => api.post('/products', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, formData) => api.put(`/products/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id) => api.delete(`/products/${id}`),
  updateStatus: (id, status) => api.patch(`/products/${id}/status`, { status }),
  stats: () => api.get('/products/admin/stats'),
};

// ─── CATEGORIES ───
export const categoriesApi = {
  list: () => publicApi.get('/categories'),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
};

// ─── ORDERS ───
export const ordersApi = {
  list: (params) => api.get('/orders', { params }),
  get: (id) => api.get(`/orders/${id}`),
  create: (data) => api.post('/orders', data),
  updateStatus: (id, status) => api.patch(`/orders/${id}/status`, { status }),
};

// ─── CUSTOMERS ───
export const customersApi = {
  list: (params) => api.get('/customers', { params }),
};

// ─── DASHBOARD ───
export const dashboardApi = {
  stats: () => api.get('/dashboard'),
};

// ─── SETTINGS ───
export const settingsApi = {
  get: () => publicApi.get('/settings'),
  update: (data) => api.put('/settings', data),
};

export default api;