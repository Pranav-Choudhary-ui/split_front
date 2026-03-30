import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

/**
 * Base API service providing shared HTTP methods.
 * All domain services extend this to avoid duplicating request logic (DRY).
 * Handles auth token injection and centralized error transformation.
 */
class ApiService {
  constructor(basePath = '') {
    this.client = axios.create({
      baseURL: `${API_BASE_URL}${basePath}`,
      headers: { 'Content-Type': 'application/json' },
    });

    this.client.interceptors.request.use((config) => {
      const token = localStorage.getItem('accessToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    this.client.interceptors.response.use(
      (response) => response.data,
      (error) => {
        const message =
          error.response?.data?.message || error.message || 'An unexpected error occurred';
        const status = error.response?.status;

        if (status === 403) {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }

        return Promise.reject({ message, status });
      }
    );
  }

  get(url, config) {
    return this.client.get(url, config);
  }

  post(url, data, config) {
    return this.client.post(url, data, config);
  }

  put(url, data, config) {
    return this.client.put(url, data, config);
  }

  patch(url, data, config) {
    return this.client.patch(url, data, config);
  }

  delete(url, data) {
    return this.client.delete(url, { data });
  }
}

export default ApiService;
