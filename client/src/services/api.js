import axios from 'axios';

// Base Axios instance configuration
const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor for error handling
API.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('[API Error]', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

/**
 * Endpoint triggers - Phase 1 placeholder
 */
export const scanUrlEndpoint = async (url) => {
  const response = await API.post('/scan', { url });
  return response.data;
};

export const checkEngineHealth = async () => {
  const response = await API.get('/health');
  return response.data;
};

export default API;
