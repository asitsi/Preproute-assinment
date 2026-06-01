import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@/types'
import { login as loginApi } from '@/api'

interface AuthState {
  token: string | null
  user: User | null
  isAuthenticated: boolean
  login: (userId: string, password: string) => Promise<void>
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      isAuthenticated: false,
      login: async (userId, password) => {
        const response = await loginApi(userId, password)
        if (response.status !== 'success') {
          throw new Error(response.message || 'Login failed')
        }
        localStorage.setItem('preprouter_token', response.data.token)
        set({
          token: response.data.token,
          user: response.data.user,
          isAuthenticated: true,
        })
      },
      logout: () => {
        localStorage.removeItem('preprouter_token')
        set({ token: null, user: null, isAuthenticated: false })
      },
    }),
    {
      name: 'preprouter-auth',
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.token) {
          localStorage.setItem('preprouter_token', state.token)
        }
      },
    },
  ),
)
