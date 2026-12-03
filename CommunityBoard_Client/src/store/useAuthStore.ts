import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface AuthState {
  /** JWT from /api/auth/login|register. Null = logged out. */
  token: string | null
  setToken: (token: string) => void
  logout: () => void
}

/**
 * CLIENT state: only the session token, persisted to LocalStorage so a reload keeps you logged in.
 * The user profile itself is SERVER state and lives in TanStack Query (`useCurrentUser`),
 * so it is never duplicated here.
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      setToken: (token) => set({ token }),
      logout: () => set({ token: null }),
    }),
    { name: 'communityboard-auth' },
  ),
)
