// Mirrors the backend auth contract (CommunityBoard_Backend/src/types/auth.ts).

export interface User {
  id: number
  email: string
  displayName: string
  createdAt: string
}

export interface AuthResponse {
  user: User
  /** JWT, sent back as `Authorization: Bearer <token>` */
  token: string
}

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  email: string
  displayName: string
  password: string
}
