import axios, { AxiosError, AxiosResponse } from 'axios';
import { useAuthStore } from '@/stores/auth';
import router from '@/router';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor per aggiungere token JWT
api.interceptors.request.use(
  (config) => {
    const authStore = useAuthStore();
    const token = authStore.token;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor per gestire 401 e logout automatico
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      const authStore = useAuthStore();

      // Logout automatico su 401
      authStore.logout();

      // Redirect al login se non ci siamo già
      if (router.currentRoute.value.path !== '/login') {
        router.push('/login?message=session_expired');
      }
    }

    return Promise.reject(error);
  }
);

export default api;