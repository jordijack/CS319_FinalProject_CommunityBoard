import { useMutation, useQuery, useQueryClient, type UseMutationResult } from '@tanstack/react-query'
import { useLocation, useNavigate } from 'react-router'
import { authApi } from '../api/auth.api'
import { useAuthStore } from '../store/useAuthStore'
import { toast } from '../store/useUiStore'
import type { AuthResponse, LoginPayload, RegisterPayload, User } from '../types/auth'

export const authKeys = {
  me: ['auth', 'me'] as const,
}

export interface CurrentUser {
  /** The logged-in user, or null when logged out. */
  user: User | null
  /** True while a stored token is being checked against /api/auth/me. */
  isLoading: boolean
}

/**
 * The logged-in user (SERVER state, TanStack Query). Only runs when Zustand holds a token.
 * Fetched once per session (staleTime Infinity); login/register seed it directly.
 */
export function useCurrentUser(): CurrentUser {
  const token = useAuthStore((s) => s.token)
  const { data, isPending } = useQuery({
    queryKey: authKeys.me,
    queryFn: ({ signal }) => authApi.me(signal),
    enabled: token !== null,
    staleTime: Infinity,
    retry: false,
  })
  const user = token ? (data ?? null) : null
  return { user, isLoading: token !== null && isPending }
}

/** After login/register: store the token (client) + seed the profile (server cache), go back. */
function useOnAuthenticated(): (res: AuthResponse, message: string) => void {
  const queryClient = useQueryClient()
  const setToken = useAuthStore((s) => s.setToken)
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/posts'

  return (res, message) => {
    queryClient.setQueryData(authKeys.me, res.user)
    setToken(res.token)
    toast.success(message)
    void navigate(from, { replace: true })
  }
}

export function useLogin(): UseMutationResult<AuthResponse, Error, LoginPayload> {
  const onAuthenticated = useOnAuthenticated()
  return useMutation({
    mutationFn: (payload: LoginPayload) => authApi.login(payload),
    meta: { skipGlobalErrorToast: true }, // the form shows the error inline
    onSuccess: (res) => onAuthenticated(res, `ยินดีต้อนรับ ${res.user.displayName}`),
  })
}

export function useRegister(): UseMutationResult<AuthResponse, Error, RegisterPayload> {
  const onAuthenticated = useOnAuthenticated()
  return useMutation({
    mutationFn: (payload: RegisterPayload) => authApi.register(payload),
    meta: { skipGlobalErrorToast: true },
    onSuccess: (res) => onAuthenticated(res, `สมัครสมาชิกสำเร็จ ยินดีต้อนรับ ${res.user.displayName}`),
  })
}

export function useLogout(): () => void {
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()
  return () => {
    logout()
    toast.info('ออกจากระบบแล้ว')
    void navigate('/')
  }
}

/**
 * Guard for actions that need an account: returns true when logged in, otherwise
 * shows a toast and sends the user to /login (and back here afterwards).
 */
export function useRequireLogin(): () => boolean {
  const token = useAuthStore((s) => s.token)
  const navigate = useNavigate()
  const location = useLocation()
  return () => {
    if (token) return true
    toast.info('กรุณาเข้าสู่ระบบก่อน')
    void navigate('/login', { state: { from: location.pathname } })
    return false
  }
}
