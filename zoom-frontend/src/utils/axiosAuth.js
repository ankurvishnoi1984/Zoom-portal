import axios from 'axios';
import { API_URL } from './constant';

export const getAuthHeader = () => {
  const token = sessionStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

axios.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('token');
  if (token && config.url?.startsWith(API_URL)) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axios.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginRequest = error.config?.url?.endsWith('/login');
    if (error.response?.status === 401 && !isLoginRequest) {
      sessionStorage.clear();
      window.location.replace('/');
    }
    return Promise.reject(error);
  }
);
