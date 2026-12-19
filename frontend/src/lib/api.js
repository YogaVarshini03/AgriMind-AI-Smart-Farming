const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

export function getToken() {
  return localStorage.getItem('agrimind_token') || sessionStorage.getItem('agrimind_token');
}

export function setToken(token, remember = true) {
  localStorage.removeItem('agrimind_token');
  sessionStorage.removeItem('agrimind_token');
  if (token) {
    (remember ? localStorage : sessionStorage).setItem('agrimind_token', token);
  }
}

export function clearToken() {
  localStorage.removeItem('agrimind_token');
  sessionStorage.removeItem('agrimind_token');
  localStorage.removeItem('agrimind_user');
}

async function request(path, options = {}) {
  const token = getToken();
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text };
  }

  if (!res.ok) {
    const msg =
      data?.message ||
      data?.error ||
      (typeof data === 'object' && data !== null ? Object.values(data).flat().join(', ') : null) ||
      `Request failed (${res.status})`;
    const err = new Error(msg);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const api = {
  // Auth
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  forgotPassword: (email) => request('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  verifyOtp: (email, otp) => request('/auth/verify-otp', { method: 'POST', body: JSON.stringify({ email, otp }) }),
  resetPassword: (body) => request('/auth/reset-password', { method: 'POST', body: JSON.stringify(body) }),

  // Profile & Dashboard
  getProfile: () => request('/profile'),
  updateProfile: (body) => request('/profile', { method: 'PUT', body: JSON.stringify(body) }),
  getDashboardSummary: () => request('/dashboard/summary'),

  // Disease Detection
  predictDisease: (formData) => request('/disease/predict', { method: 'POST', body: formData }),
  getDiseaseHistory: () => request('/disease/history'),
  getDiseaseCatalog: () => request('/disease/catalog'),

  // Crop Recommendation
  recommendCrop: (body) => request('/crop-recommendation', { method: 'POST', body: JSON.stringify(body) }),
  getCropRecHistory: () => request('/crop-recommendation/history'),

  // Soil Analysis
  analyzeSoil: (body) => request('/soil/analyze', { method: 'POST', body: JSON.stringify(body) }),
  getSoilHistory: () => request('/soil/history'),

  // Weather
  getWeather: (location) => request(`/weather${location ? `?location=${encodeURIComponent(location)}` : ''}`),

  // Irrigation
  getIrrigation: () => request('/irrigation'),
  createIrrigation: (body) => request('/irrigation', { method: 'POST', body: JSON.stringify(body) }),
  updateIrrigationStatus: (id, status) =>
    request(`/irrigation/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteIrrigation: (id) => request(`/irrigation/${id}`, { method: 'DELETE' }),

  // Fertilizer
  recommendFertilizer: (body) => request('/fertilizer/recommend', { method: 'POST', body: JSON.stringify(body) }),
  getFertilizerHistory: () => request('/fertilizer/history'),

  // Farms & Crops
  getFarms: () => request('/farms'),
  createFarm: (body) => request('/farms', { method: 'POST', body: JSON.stringify(body) }),
  deleteFarm: (id) => request(`/farms/${id}`, { method: 'DELETE' }),
  getCrops: () => request('/farms/crops'),
  createCrop: (body) => request('/farms/crops', { method: 'POST', body: JSON.stringify(body) }),
  deleteCrop: (id) => request(`/farms/crops/${id}`, { method: 'DELETE' }),

  // Tasks
  getTasks: () => request('/tasks'),
  createTask: (body) => request('/tasks', { method: 'POST', body: JSON.stringify(body) }),
  toggleTask: (id) => request(`/tasks/${id}/toggle`, { method: 'PATCH' }),
  deleteTask: (id) => request(`/tasks/${id}`, { method: 'DELETE' }),

  // Market & Notifications
  getMarketPrices: (crop) => request(`/market/prices${crop ? `?crop=${encodeURIComponent(crop)}` : ''}`),
  getNotifications: () => request('/notifications'),
  markNotificationRead: (id) => request(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllNotificationsRead: () => request('/notifications/read-all', { method: 'PATCH' }),

  // Admin
  getAdminOverview: () => request('/admin/overview'),
  getAdminUsers: () => request('/admin/users'),
  updateAdminUserStatus: (id, isActive) =>
    request(`/admin/users/${id}/status`, { method: 'PATCH', body: JSON.stringify({ isActive }) }),
  updateAdminUserRole: (id, role) =>
    request(`/admin/users/${id}/role`, { method: 'PATCH', body: JSON.stringify({ role }) }),
};
