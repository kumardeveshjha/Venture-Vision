import axios from 'axios'

// ── Base API Client ───────────────────────────────────
// Single axios instance used by all API calls
// Reads backend URL from .env.local
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  headers: { 'Content-Type': 'application/json' },
})

// ── Auto-attach JWT token ─────────────────────────────
// Every request automatically gets the token from
// localStorage — no need to add it manually each time
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('vv_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// ── Auto-handle expired tokens ────────────────────────
// If backend returns 401 — token expired or invalid
// Clears storage and redirects to login automatically
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginCall = error.config?.url?.includes('/auth/login')
    if (error.response?.status === 401 && !isLoginCall) {
      localStorage.removeItem('vv_token')
      localStorage.removeItem('vv_user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api

// ── Auth ──────────────────────────────────────────────
export const authAPI = {
  
  register: async (data: {
    full_name: string
    email: string
    password: string
    role: string
    firm_name: string
  }) => {
    const res = await api.post('/auth/register', data)
    return res.data
  },

  login: async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password })
    localStorage.setItem('vv_token', res.data.access_token)
    localStorage.setItem('vv_user', JSON.stringify(res.data.user))
    return res.data
  },

  logout: () => {
    localStorage.removeItem('vv_token')
    localStorage.removeItem('vv_user')
    window.location.href = '/login'
  },

  getMe: async () => {
    const res = await api.get('/auth/me')
    return res.data
  },

  updateProfile: async (data: object) => {
    const res = await api.put('/auth/me', data)
    return res.data
  },

  getCurrentUser: () => {
    const user = localStorage.getItem('vv_user')
    return user ? JSON.parse(user) : null
  },

  isLoggedIn: () => !!localStorage.getItem('vv_token'),
}

// ── Companies ─────────────────────────────────────────
export const companiesAPI = {
  getAll: async () => {
    const res = await api.get('/companies/')
    return res.data
  },

  getById: async (id: number) => {
    const res = await api.get(`/companies/${id}`)
    return res.data
  },

  create: async (data: object) => {
    const res = await api.post('/companies/', data)
    return res.data
  },

  delete: async (id: number) => {
    const res = await api.delete(`/companies/${id}`)
    return res.data
  },
}

// ── Signals ───────────────────────────────────────────
export const signalsAPI = {
  getByCompany: async (id: number) => {
    const res = await api.get(`/signals/${id}`)
    return res.data
  },
}

// ── Scores ────────────────────────────────────────────
export const scoresAPI = {
  getByCompany: async (id: number) => {
    const res = await api.get(`/scores/${id}`)
    return res.data
  },

  getHistory: async (id: number) => {
    const res = await api.get(`/scores/${id}/history`)
    return res.data
  },
}

// ── Alerts ────────────────────────────────────────────
export const alertsAPI = {
  getAll: async () => {
    const res = await api.get('/alerts/')
    return res.data
  },

  getUnreadCount: async () => {
    const res = await api.get('/alerts/unread-count')
    return res.data
  },

  markRead: async (id: number) => {
    const res = await api.put(`/alerts/${id}/read`)
    return res.data
  },

  markAllRead: async () => {
    const res = await api.put('/alerts/mark-all-read')
    return res.data
  },
}