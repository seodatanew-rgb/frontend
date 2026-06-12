import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { authAPI } from '../services/api'

interface User {
  _id: string
  name: string
  email: string
  role: 'user' | 'admin'
  avatar?: { url: string }
  wishlist?: string[]
}

interface AuthState {
  user: User | null
  token: string | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  fetchMe: () => Promise<void>
  setUser: (user: User) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,

      login: async (email, password) => {
        const res = await authAPI.login({ email, password })
        const { token, user } = res.data
        localStorage.setItem('token', token)
        set({ token, user })
      },

      register: async (name, email, password) => {
        const res = await authAPI.register({ name, email, password })
        const { token, user } = res.data
        localStorage.setItem('token', token)
        set({ token, user })
      },

      logout: async () => {
        await authAPI.logout().catch(() => {})
        localStorage.removeItem('token')
        set({ user: null, token: null })
      },

      fetchMe: async () => {
        try {
          const res = await authAPI.getMe()
          set({ user: res.data.user })
        } catch {
          set({ user: null, token: null })
          localStorage.removeItem('token')
        }
      },

      setUser: (user) => set({ user }),
    }),
    {
      name: 'auth-store',
      partialize: (state) => ({ token: state.token, user: state.user }),
    }
  )
)
