import axios from 'axios';

const API = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? 'https://fintrack-zt1k.onrender.com' : 'http://localhost:5000');
const api = axios.create({ baseURL: API + '/api' });

api.interceptors.request.use((c) => {
  const t = localStorage.getItem('token');
  if (t) c.headers.Authorization = `Bearer ${t}`;
  return c;
});

api.interceptors.response.use(
  (r) => r,
  (e) => {
    if (e.response?.status === 401 && !e.config.url.startsWith('/auth')) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(e);
  }
);

export const errMsg = (e) => e.response?.data?.message || e.message || 'Something went wrong';
export default api;
