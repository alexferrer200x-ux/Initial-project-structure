import axios from 'axios'

// Use environment variable for API URL, fallback to localhost for development
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

console.log('🔗 API Base URL:', API_BASE_URL)

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    // Try to get token from auth-storage
    const authStorage = localStorage.getItem('auth-storage')
    let token = null
    
    if (authStorage) {
      try {
        const parsed = JSON.parse(authStorage)
        token = parsed.state?.token
        console.log('🔵 API Interceptor - Token from auth-storage:', token ? 'Yes' : 'No')
      } catch (e) {
        console.error('Error parsing auth-storage:', e)
      }
    }
    
    // Fallback to direct token key
    if (!token) {
      token = localStorage.getItem('token')
      console.log('🔵 API Interceptor - Token from direct key:', token ? 'Yes' : 'No')
    }
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
      console.log('🔵 API Interceptor - Added Authorization header')
    } else {
      console.log('🔵 API Interceptor - No token found')
    }
    
    return config
  },
  (error) => {
    console.error('🔴 API Interceptor Error:', error)
    return Promise.reject(error)
  }
)

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log('🟢 API Response:', response.status, response.config.url)
    return response
  },
  (error) => {
    console.error('🔴 API Response Error:', error.response?.status, error.config?.url)
    if (error.response?.status === 401) {
      console.log('🔴 401 Unauthorized - Clearing storage')
      localStorage.removeItem('token')
      localStorage.removeItem('auth-storage')
    }
    return Promise.reject(error)
  }
)

export default api