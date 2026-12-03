import axios, { type AxiosInstance } from 'axios';

const REQUEST_TIMEOUT: number = 5000;

export const createAPI = (): AxiosInstance => axios.create({
  baseURL: String(import.meta.env.VITE_BACKEND_URL),
  timeout: REQUEST_TIMEOUT,
});
