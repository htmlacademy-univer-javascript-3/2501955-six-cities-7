import axios, { type AxiosInstance } from 'axios';
import { getAuthToken } from './auth-token';

const REQUEST_TIMEOUT: number = 5000;
const AUTH_TOKEN_HEADER: string = 'X-Token';

export const createAPI = (): AxiosInstance => {
  const api: AxiosInstance = axios.create({
    baseURL: String(import.meta.env.VITE_BACKEND_URL),
    timeout: REQUEST_TIMEOUT,
  });

  api.interceptors.request.use((config) => {
    const token: string = getAuthToken();
    if (token) {
      config.headers.set(AUTH_TOKEN_HEADER, token);
    }

    return config;
  });

  return api;
};
