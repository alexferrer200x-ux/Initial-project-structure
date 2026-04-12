import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import api from '../services/api'

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAdmin: false,
      
      login: async (email, password) => {
        try {
          const { data } = await api.post('/auth/login', { email, password })
          console.log('Login response user:', data.user)
          
          set({ 
            user: data.user, 
            token: data.token,
            isAdmin: data.user?.isAdmin || data.user?.role === 'admin'
          })
          
          // Also save token separately for API interceptor
          localStorage.setItem('token', data.token)
          
          return data
        } catch (error) {
          console.error('Login failed:', error.response?.data || error.message)
          throw error
        }
      },
      
      register: async (userData) => {
        try {
          const { data } = await api.post('/auth/register', userData)
          set({ 
            user: data.user, 
            token: data.token,
            isAdmin: data.user?.isAdmin || data.user?.role === 'admin'
          })
          localStorage.setItem('token', data.token)
          return data
        } catch (error) {
          console.error('Register failed:', error.response?.data || error.message)
          throw error
        }
      },
      
      logout: () => {
        set({ user: null, token: null, isAdmin: false })
        localStorage.removeItem('auth-storage')
        localStorage.removeItem('token')
      },
      
      updateUser: (updatedData) => {
        set((state) => ({
          user: state.user ? { ...state.user, ...updatedData } : updatedData
        }))
      },
      
      getToken: () => get().token,
      getUser: () => get().user,
      isAuthenticated: () => !!get().token && !!get().user
    }),
    {
      name: 'auth-storage',
      getStorage: () => localStorage,
      partialize: (state) => ({ user: state.user, token: state.token })
    }
  )
)

export default useAuthStore