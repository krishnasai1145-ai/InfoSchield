import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT token automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('infoshield_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle 401 globally — redirect to login
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('infoshield_token')
      localStorage.removeItem('infoshield_user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  register: (data: { email: string; username: string; password: string; full_name: string }) =>
    api.post('/auth/register', data),
  login: (data: { username: string; password: string }) =>
    api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
  changePassword: (data: { current_password: string; new_password: string }) =>
    api.post('/auth/change-password', data),
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
export const dashboardApi = {
  stats: () => api.get('/dashboard/stats'),
  activity: (days = 7) => api.get(`/dashboard/activity?days=${days}`),
}

// ── Scans ─────────────────────────────────────────────────────────────────────
export const scansApi = {
  create: (data: { scan_type: string; target: string }) => api.post('/scans/', data),
  list: (params?: { scan_type?: string; risk_level?: string; skip?: number; limit?: number }) =>
    api.get('/scans/', { params }),
  get: (id: number) => api.get(`/scans/${id}`),
  delete: (id: number) => api.delete(`/scans/${id}`),
}

// ── Incidents ─────────────────────────────────────────────────────────────────
export const incidentsApi = {
  create: (data: {
    title: string
    description: string
    severity: string
    category: string
    affected_assets?: string[]
    scan_id?: number
  }) => api.post('/incidents/', data),
  list: (params?: { status?: string; severity?: string; skip?: number; limit?: number }) =>
    api.get('/incidents/', { params }),
  get: (id: number) => api.get(`/incidents/${id}`),
  update: (id: number, data: Record<string, unknown>) => api.patch(`/incidents/${id}`, data),
  delete: (id: number) => api.delete(`/incidents/${id}`),
}

// ── Vulnerabilities ───────────────────────────────────────────────────────────
export const vulnsApi = {
  list: (params?: { severity?: string; status?: string }) =>
    api.get('/vulnerabilities/', { params }),
  get: (id: number) => api.get(`/vulnerabilities/${id}`),
  updateStatus: (id: number, status: string) =>
    api.patch(`/vulnerabilities/${id}/status?status=${status}`),
}

// ── AI ────────────────────────────────────────────────────────────────────────
export const aiApi = {
  analyze: (context: string, analysis_type = 'general') =>
    api.post('/ai/analyze', { context, analysis_type }),
  tips: () => api.get('/ai/tips'),
}

// ── Health ────────────────────────────────────────────────────────────────────
export const healthApi = {
  check: () => api.get('/health'),
}
