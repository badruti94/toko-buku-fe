import axios from 'axios';

const envApiUrl = import.meta.env.VITE_API_URL;
export const baseURL = envApiUrl && envApiUrl.trim() !== '' ? envApiUrl : 'http://localhost:3002';

const api = axios.create({
  baseURL,
});
let refreshInProgress = null;
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    const errorData = error.response?.data;
    if (errorData && errorData.message == null && errorData.error?.message) {
      errorData.message = errorData.error.message;
    }

    const requestUrl = originalRequest?.url ?? '';
    const endpointAuth = /(^|\/)auth\/(login|refresh)$/.test(requestUrl);

    if (error.response?.status === 401 && !originalRequest._retry && !endpointAuth) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        
        if (!refreshInProgress) {
          refreshInProgress = api
            .post('auth/refresh', { refreshToken })
            .finally(() => {
              refreshInProgress = null;
            });
        }

        const res = await refreshInProgress;

        const newToken = res.data.data.token;
        localStorage.setItem('token', newToken);

        const newRefreshToken = res.data.data.refreshToken;
        if (newRefreshToken) localStorage.setItem('refreshToken', newRefreshToken);

        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        refreshInProgress = null;
        localStorage.clear();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;