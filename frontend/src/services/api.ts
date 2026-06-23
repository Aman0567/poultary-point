import axios from 'axios';

// Since we defined proxy in vite.config.ts, we can use relative path '/api' for dev
const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Inject JWT token into headers if available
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

// Response Interceptor: Handle auth errors (e.g. 401 Unauthorized) globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Token might be expired/invalid, clear local session
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // We can trigger page reload or dispatch event if needed, but Context handles it
    }
    return Promise.reject(error);
  }
);

export default api;
