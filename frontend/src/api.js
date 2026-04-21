// axios API 封裝工具
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({ baseURL: API_BASE });

// 自動加入 JWT Token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('tw_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Auth ──────────────────────────
export const login = (username, password) =>
  api.post('/auth/login', { username, password }).then((r) => r.data);

// ── Cards ─────────────────────────
export const drawCard = () =>
  api.get('/cards/draw').then((r) => r.data);

// ── Sessions ──────────────────────
export const commitCard = (card_id) =>
  api.post('/sessions/commit', { card_id }).then((r) => r.data);

export const submitReflection = (session_id, score, note) =>
  api.post('/sessions/reflect', { session_id, score, note }).then((r) => r.data);

// ── Reports ───────────────────────
export const getManagerReport = (year, month) =>
  api.get('/reports/monthly', { params: { year, month } }).then((r) => r.data);

export const getOrgReport = (year, month) =>
  api.get('/reports/org', { params: { year, month } }).then((r) => r.data);

export default api;
