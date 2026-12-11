import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL?.trim() || 'http://localhost:5000',
  timeout: 15_000,
});

export function describeApiError(error) {
  if (!axios.isAxiosError(error)) return error.message;
  if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
    return 'The backend took too long to respond. Try again.';
  }
  if (!error.response) return 'Could not reach the backend. Check that it is running and try again.';
  return error.response.data?.message || `The backend returned HTTP ${error.response.status}.`;
}

export default apiClient;
