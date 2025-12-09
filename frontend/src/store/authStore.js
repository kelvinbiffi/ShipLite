import { create } from 'zustand'
import { getToken, setToken, clearToken, getUser, setUser } from '../utils/authToken'

// Initialize from localStorage if available
const storedToken = getToken()
const storedUser = getUser()

export const useAuthStore = create((set, get) => ({
  user: storedUser,
  token: storedToken,
  isLoading: false,
  isInitialized: false,
  setAuth: (user, token) => {
    set({ user, token, isInitialized: true })
    // Sync with localStorage
    if (token) {
      setToken(token)
    }
    if (user) {
      setUser(user)
    }
  },
  clearAuth: () => {
    set({ user: null, token: null, isInitialized: true })
    clearToken()
  },
  checkAuth: async () => {
    const { token } = get()
    if (!token) {
      set({ isInitialized: true })
      return false
    }

    set({ isLoading: true })
    try {
      const { getCurrentUser } = await import('../api/auth')
      const user = await getCurrentUser()
      set({ user, isLoading: false, isInitialized: true })
      if (user) {
        setUser(user)
      }
      return true
    } catch (error) {
      console.error('Auth check failed:', error)
      set({ user: null, token: null, isLoading: false, isInitialized: true })
      clearToken()
      return false
    }
  },
  initialize: async () => {
    const { token, user, isInitialized } = get()
    if (isInitialized) {
      return
    }

    // If we have token but no user, try to fetch
    if (token && !user) {
      await get().checkAuth()
    } else {
      set({ isInitialized: true })
    }
  },
}))

