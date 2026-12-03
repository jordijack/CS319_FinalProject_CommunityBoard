/** The authenticated user attached to `req.user` (decoded from the JWT). */
export interface AuthUser {
  id: number;
  email: string;
  displayName: string;
}

/** Public user shape returned by the API (never includes the password hash). */
export interface PublicUser extends AuthUser {
  createdAt: Date;
}

export interface AuthResponse {
  user: PublicUser;
  token: string;
}
