import axios from 'axios';

// In dev, Vite proxies "/api" to localhost:5000 (see vite.config.js).
// In production, set VITE_API_URL to your deployed backend, e.g.
// https://your-api.onrender.com/api
const baseURL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
});

// Normalize errors so every caller can read `err.message` regardless of
// whether the failure came from the server, network, or client code.
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const message =
      error.response?.data?.message || error.message || 'Something went wrong. Please try again.';
    return Promise.reject(new Error(message));
  }
);

export default api;
