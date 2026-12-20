import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:5080/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 30_000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('gg_access_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      const url = String(error.config?.url ?? '')
      // Clear stale session on unauthorized (except login/register)
      if (!url.includes('/auth/login') && !url.includes('/auth/register')) {
        localStorage.removeItem('gg_access_token')
        localStorage.removeItem('gg_refresh_token')
        localStorage.removeItem('gg_user')
      }
    }
    return Promise.reject(error)
  },
)

export default api

export type {
  AgentRecommendation,
  AgentResponse,
  AgentStatus,
  AuthResponse,
  LoginResult,
  OrderDto,
  PagedResult,
  ProductDetail,
  ProductListItem,
  ProductVariant,
  User,
} from './types'
