import axios from 'axios';

// Use proxy in development (/api), or full URL in production
const API_URL = process.env.REACT_APP_API_URL || '/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getMe: () => api.get('/auth/me'),
};

// Assignment API
export const assignmentAPI = {
  getAll: (status) => api.get('/assignments', { params: { status } }),
  getOne: (id) => api.get(`/assignments/${id}`),
  create: (data) => api.post('/assignments', data),
  update: (id, data) => api.put(`/assignments/${id}`, data),
  delete: (id) => api.delete(`/assignments/${id}`),
  getSubmissions: (id) => api.get(`/assignments/${id}/submissions`),
};

// Submission API
export const submissionAPI = {
  create: (data) => api.post('/submissions', data),
  getMySubmissions: () => api.get('/submissions'),
  getByAssignment: (assignmentId) => api.get(`/submissions/assignment/${assignmentId}`),
  markAsReviewed: (id) => api.put(`/submissions/${id}/review`),
};

export default api;
