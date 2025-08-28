// lib/api.ts
import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

// Add interceptors if needed (e.g., for auth headers)
api.interceptors.request.use((config) => {
  // You can modify config here (add headers, etc.)
  return config;
});

export default api;