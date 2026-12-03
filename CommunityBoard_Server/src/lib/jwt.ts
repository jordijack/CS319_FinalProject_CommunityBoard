import jwt, { type SignOptions } from "jsonwebtoken";
import { z } from "zod";
import { env } from "../config/env.js";
import type { AuthUser } from "../types/auth.js";

const ISSUER = "communityboard-api";

/** Shape of the claims we put in the token; validated on every request. */
const claimsSchema = z.object({
  sub: z.string().regex(/^\d+$/),
  email: z.string(),
  displayName: z.string(),
});

export function signToken(user: AuthUser): string {
  const options: SignOptions = {
    subject: String(user.id),
    issuer: ISSUER,
    algorithm: "HS256",
    expiresIn: env.JWT_EXPIRES_IN as NonNullable<SignOptions["expiresIn"]>,
  };
  return jwt.sign({ email: user.email, displayName: user.displayName }, env.JWT_SECRET, options);
}

/** Returns the user encoded in a valid token, or null if it is invalid / expired / tampered with. */
export function verifyToken(token: string): AuthUser | null {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET, { issuer: ISSUER, algorithms: ["HS256"] });
    const claims = claimsSchema.safeParse(decoded);
    if (!claims.success) return null;
    const { sub, email, displayName } = claims.data;
    return { id: Number(sub), email, displayName };
  } catch {
    return null;
  }
}
