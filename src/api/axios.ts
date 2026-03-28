import axios from 'axios';
import toast from 'react-hot-toast';

const api = axios.create({
  baseURL: (import.meta as any).env.VITE_API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor: add token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: only handle errors
api.interceptors.response.use(
  (response) => response, // ✅ return full AxiosResponse
  (error) => {
    if (error.response) {
      const errorData = error.response.data;
      let message = 'An error occurred';
      if (errorData && typeof errorData === 'object') {
        if ('message' in errorData) message = errorData.message;
        else if ('error' in errorData) message = errorData.error;
      }
      toast.error(message);
      
      if (error.response.status === 401) {
        localStorage.removeItem('accessToken');
        window.location.href = '/login';
      }
    } else {
      toast.error('Network error. Please check your connection.');
    }
    return Promise.reject(error);
  }
);

export default api;