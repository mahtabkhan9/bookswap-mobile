import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

// ─── REPLACE THIS WITH YOUR MACHINE'S LOCAL IP ───────────────────────────────
// Run `ipconfig` in CMD → find IPv4 Address under your Wi-Fi adapter
// Example: 'http://192.168.1.105:5000'
export const BASE_URL = 'http://10.212.192.241:5000';
// ─────────────────────────────────────────────────────────────────────────────

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
});

// Request interceptor — attach JWT token to every request
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('bookswap_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (err) {
      console.warn('Could not read token from AsyncStorage', err);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — normalize error messages
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Server responded with error status
      const message =
        error.response.data?.message ||
        `Server error (${error.response.status})`;
      return Promise.reject(new Error(message));
    } else if (error.request) {
      return Promise.reject(
        new Error('No response from server. Check your network or BASE_URL.')
      );
    }
    return Promise.reject(error);
  }
);

export default api;
