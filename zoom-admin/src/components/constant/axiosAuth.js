import axios from 'axios';
import { BASEURL } from './constant';

axios.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('token');
  if (token && config.url?.startsWith(BASEURL)) {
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
