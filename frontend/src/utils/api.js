// src/utils/api.js
// ─── Axios Instance — Single API Client ───────────────────────────────────────
// All components should import `api` from this file instead of using fetch() or
// creating their own axios instances.
//
// Usage:
//   import api from '../utils/api';
//   const res = await api.get('/donor/profile');
//   const res = await api.post('/auth/login', { email, password });

import axios from 'axios';

// In dev, Vite proxies /api → backend (vite.config.js).
// In production, set VITE_API_URL to point to your deployed backend.
const BASE_URL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : '/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000, // 15s timeout
});

// ─── Request Interceptor: attach JWT token ────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor: handle 401 globally ───────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid — clear storage and redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Use window.location to avoid needing useNavigate here
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
