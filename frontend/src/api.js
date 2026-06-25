import axios from 'axios';

// Centralized axios instance so the backend URL is configured in one place
// (via REACT_APP_API_URL) instead of being hardcoded as 'http://localhost:5632'
// across ~20 different component files. This makes it possible to point the
// frontend at a different backend (e.g. a deployed server) without editing code.
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000',
});

export default api;
