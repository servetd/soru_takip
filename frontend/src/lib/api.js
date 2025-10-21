import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Students API
export const studentsApi = {
  getAll: (params) => api.get('/students', { params }),
  getById: (id) => api.get(`/students/${id}`),
  create: (data) => api.post('/students', data),
  update: (id, data) => api.put(`/students/${id}`, data),
  delete: (id) => api.delete(`/students/${id}`),
  getClasses: () => api.get('/students/meta/classes'),
};

// Exams API
export const examsApi = {
  getByType: (type, params) => api.get(`/exams/${type}`, { params }),
  create: (type, data) => api.post(`/exams/${type}`, data),
  update: (type, id, data) => api.put(`/exams/${type}/${id}`, data),
  delete: (type, id) => api.delete(`/exams/${type}/${id}`),
};

// Analytics API
export const analyticsApi = {
  getOverview: (params) => api.get('/analytics/overview', { params }),
  getBySubject: (params) => api.get('/analytics/by-subject', { params }),
  getTrends: (params) => api.get('/analytics/trends', { params }),
  getStudentComparison: (params) => api.get('/analytics/student-comparison', { params }),
};

export default api;
