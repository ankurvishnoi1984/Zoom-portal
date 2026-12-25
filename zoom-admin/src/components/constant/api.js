import axios from 'axios';
import { BASEURL } from './constant';

export const getAuthHeader = () => {
  const token = sessionStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const attachInterceptors = (client, matchAllUrls = false) => {
  client.interceptors.request.use((config) => {
    const token = sessionStorage.getItem('token');
    if (token && (matchAllUrls || config.url?.startsWith(BASEURL))) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  client.interceptors.response.use(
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
};

export const api = axios.create({ baseURL: BASEURL });
attachInterceptors(api, true);
attachInterceptors(axios, false);

export default api;
