import type { ApiSuccess } from '../types/api'
import type { AuthResponse, LoginPayload, RegisterPayload, User } from '../types/auth'
import { http } from './http'

const unwrap = <T>(res: ApiSuccess<T>): T => res.data

export const authApi = {
  register: (payload: RegisterPayload): Promise<AuthResponse> =>
    http<ApiSuccess<AuthResponse>>('/auth/register', { method: 'POST', body: payload }).then(unwrap),

  login: (payload: LoginPayload): Promise<AuthResponse> =>
    http<ApiSuccess<AuthResponse>>('/auth/login', { method: 'POST', body: payload }).then(unwrap),

  me: (signal?: AbortSignal): Promise<User> => http<ApiSuccess<User>>('/auth/me', { signal }).then(unwrap),
}
