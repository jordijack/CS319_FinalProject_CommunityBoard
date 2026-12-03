import type { RequestHandler } from "express";
import { verifyToken } from "../lib/jwt.js";
import { HttpError } from "../utils/httpError.js";

/**
 * Reads `Authorization: Bearer <jwt>` and attaches the decoded user to `req.user`.
 * No header -> anonymous (req.user = null). A header with an invalid/expired token -> 401,
 * so the client knows to drop its stale session instead of silently acting as a guest.
 */
export const attachUser: RequestHandler = (req, _res, next) => {
  const header = req.header("authorization");
  if (!header) {
    req.user = null;
    return next();
  }
  const [scheme, token] = header.split(" ");
  const user = scheme === "Bearer" && token ? verifyToken(token) : null;
  if (!user) return next(HttpError.unauthorized("Your session has expired. Please log in again"));
  req.user = user;
  next();
};

/** Any logged-in user. */
export const requireAuth: RequestHandler = (req, _res, next) => {
  if (!req.user) return next(HttpError.unauthorized("Please log in to continue"));
  next();
};
