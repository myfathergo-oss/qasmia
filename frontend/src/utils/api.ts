import axios from 'axios'

// In production (APK / deployed), VITE_API_BASE_URL points to Railway backend.
// In development, Vite proxy handles /api → localhost:3001.
const baseURL = import.meta.env.VITE_API_BASE_URL
  ? `${import.meta.env.VITE_API_BASE_URL}/api`
  : '/api'

const api = axios.create({
  baseURL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

// Response interceptor: handle 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('qasmia_token')
      localStorage.removeItem('qasmia_user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default api
