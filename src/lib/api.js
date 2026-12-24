import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ul_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !error.config.url.includes('/auth/login')) {
      localStorage.removeItem('ul_token');
      window.dispatchEvent(new Event('ul:logout'));
    }
    return Promise.reject(error);
  }
);

export default api;

export const API = {
  auth: {
    login: (email, password) => api.post('/auth/login', { email, password }),
    me: () => api.get('/auth/me'),
  },
  memes: {
    list: (params) => api.get('/memes', { params }),
    get: (id) => api.get(`/memes/${id}`),
    random: () => api.get('/memes/random'),
    like: (id) => api.post(`/memes/${id}/like`),
    view: (id) => api.post(`/memes/${id}/view`),
  },
  categories: {
    list: () => api.get('/categories'),
  },
  collections: {
    list: () => api.get('/collections'),
    get: (id) => api.get(`/collections/${id}`),
  },
  admin: {
    memes: (params) => api.get('/admin/memes', { params }),
    createMeme: (payload) => api.post('/admin/memes', payload),
    updateMeme: (id, payload) => api.put(`/admin/memes/${id}`, payload),
    deleteMeme: (id) => api.delete(`/admin/memes/${id}`),
    upload: (file) => {
      const form = new FormData();
      form.append('image', file);
      return api.post('/admin/upload', form).then((response) => response.data);
    },
    stats: () => api.get('/admin/stats'),
    categories: {
      list: () => api.get('/admin/categories'),
      create: (payload) => api.post('/admin/categories', payload),
      update: (id, payload) => api.put(`/admin/categories/${id}`, payload),
      remove: (id) => api.delete(`/admin/categories/${id}`),
    },
    collections: {
      list: () => api.get('/admin/collections'),
      create: (payload) => api.post('/admin/collections', payload),
      update: (id, payload) => api.put(`/admin/collections/${id}`, payload),
      remove: (id) => api.delete(`/admin/collections/${id}`),
    },
  },
};