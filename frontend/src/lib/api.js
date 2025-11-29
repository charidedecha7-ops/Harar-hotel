import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  setup: (data) => api.post('/auth/setup', data),
  me: () => api.get('/auth/me'),
  resetPassword: (email) => api.post('/auth/reset-password', { email }),
};

// Rooms
export const roomsAPI = {
  getAll: (params) => api.get('/rooms', { params }),
  getOne: (id) => api.get(`/rooms/${id}`),
  create: (data) => api.post('/rooms', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, data) => api.put(`/rooms/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id) => api.delete(`/rooms/${id}`),
};

// Bookings
export const bookingsAPI = {
  getAll: (params) => api.get('/bookings', { params }),
  getOne: (id) => api.get(`/bookings/${id}`),
  getCalendar: (params) => api.get('/bookings/calendar', { params }),
  checkAvailability: (data) => api.post('/bookings/check-availability', data),
  create: (data) => api.post('/bookings', data),
  update: (id, data) => api.put(`/bookings/${id}`, data),
  checkIn: (id) => api.put(`/bookings/${id}/checkin`),
  checkOut: (id) => api.put(`/bookings/${id}/checkout`),
  cancel: (id) => api.delete(`/bookings/${id}`),
};

// Customers
export const customersAPI = {
  getAll: (params) => api.get('/customers', { params }),
  getOne: (id) => api.get(`/customers/${id}`),
  create: (data) => api.post('/customers', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, data) => api.put(`/customers/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
};

// Staff
export const staffAPI = {
  getAll: (params) => api.get('/staff', { params }),
  getOne: (id) => api.get(`/staff/${id}`),
  getToday: () => api.get('/staff/today'),
  create: (data) => api.post('/staff', data),
  update: (id, data) => api.put(`/staff/${id}`, data),
  delete: (id) => api.delete(`/staff/${id}`),
};

// Payments
export const paymentsAPI = {
  getAll: (params) => api.get('/payments', { params }),
  getReport: (params) => api.get('/payments/report', { params }),
  create: (data) => api.post('/payments', data),
  getInvoice: (bookingId) => api.get(`/payments/invoice/${bookingId}`, { responseType: 'blob' }),
  exportExcel: (params) => api.get('/payments/export/excel', { params, responseType: 'blob' }),
};

// Dashboard
export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
  getRevenueChart: (params) => api.get('/dashboard/revenue-chart', { params }),
  getBookingTrends: (params) => api.get('/dashboard/booking-trends', { params }),
  getRoomDistribution: () => api.get('/dashboard/room-distribution'),
};

export default api;
