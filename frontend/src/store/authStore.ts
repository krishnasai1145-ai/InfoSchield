import { create } from 'zustand'
import type { User } from '../types'

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  setAuth: (user: User, token: string) => void
  clearAuth: () => void
  updateUser: (user: Partial<User>) => void
}

const storedToken = localStorage.getItem('infoshield_token')
const storedUser = localStorage.getItem('infoshield_user')

export const useAuthStore = create<AuthState>((set) => ({
  user: storedUser ? JSON.parse(storedUser) : null,
  token: storedToken,
  isAuthenticated: !!storedToken,

  setAuth: (user, token) => {
    localStorage.setItem('infoshield_token', token)
    localStorage.setItem('infoshield_user', JSON.stringify(user))
    set({ user, token, isAuthenticated: true })
  },

  clearAuth: () => {
    localStorage.removeItem('infoshield_token')
    localStorage.removeItem('infoshield_user')
    set({ user: null, token: null, isAuthenticated: false })
  },

  updateUser: (partial) => {
    set((state) => {
      if (!state.user) return {}
      const updated = { ...state.user, ...partial }
      localStorage.setItem('infoshield_user', JSON.stringify(updated))
      return { user: updated }
    })
  },
}))
