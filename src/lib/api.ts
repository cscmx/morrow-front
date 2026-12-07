import axios from 'axios'

export const TOKEN_KEY = 'morrow_token'
export const USER_KEY = 'morrow_user'

// A wrong password also returns 401, so these calls must not log the user out.
const PUBLIC_AUTH_PATHS = ['/login', '/register']

let onUnauthorized: () => void = () => {}

export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: { Accept: 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`)
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isUnauthorized = axios.isAxiosError(error) && error.response?.status === 401
    const url = error.config?.url ?? ''
    if (isUnauthorized && !PUBLIC_AUTH_PATHS.includes(url)) {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
      onUnauthorized()
    }
    return Promise.reject(error)
  },
)
