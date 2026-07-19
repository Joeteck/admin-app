import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { secureStorage, STORAGE_KEYS } from './secure-storage';

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000/api/v1';

export const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 15000,
});

apiClient.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  const token = await secureStorage.get(STORAGE_KEYS.accessToken);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Refresh-on-401 handling. Queues concurrent requests that fail while a refresh
// is already in flight, so a burst of parallel calls doesn't trigger N refreshes.
let isRefreshing = false;
let pendingQueue: Array<(token: string | null) => void> = [];

function resolveQueue(token: string | null) {
  pendingQueue.forEach((resolve) => resolve(token));
  pendingQueue = [];
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;

    if (error.response?.status !== 401 || !originalRequest || originalRequest._retry) {
      return Promise.reject(error);
    }

    if (originalRequest.url?.includes('/auth/')) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        pendingQueue.push((token) => {
          if (!token) {
            reject(error);
            return;
          }
          originalRequest.headers.Authorization = `Bearer ${token}`;
          resolve(apiClient(originalRequest));
        });
      });
    }

    isRefreshing = true;
    try {
      const refreshToken = await secureStorage.get(STORAGE_KEYS.refreshToken);
      if (!refreshToken) throw error;

      const { data } = await axios.post(`${API_URL}/auth/refresh`, { refreshToken });
      const newAccessToken: string = data.data.accessToken;
      const newRefreshToken: string = data.data.refreshToken;

      await secureStorage.set(STORAGE_KEYS.accessToken, newAccessToken);
      await secureStorage.set(STORAGE_KEYS.refreshToken, newRefreshToken);

      resolveQueue(newAccessToken);
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
      return apiClient(originalRequest);
    } catch (refreshError) {
      resolveQueue(null);
      await secureStorage.remove(STORAGE_KEYS.accessToken);
      await secureStorage.remove(STORAGE_KEYS.refreshToken);
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  },
);
