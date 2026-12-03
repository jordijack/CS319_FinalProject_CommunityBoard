import type { AuthUser } from "./auth.js";

declare global {
  namespace Express {
    interface Request {
      /** Attached by `attachUser` middleware; null for anonymous requests. */
      user?: AuthUser | null;
      /** Parsed & sanitised input written by the `validate` middleware. */
      validated?: Partial<Record<"body" | "params" | "query", unknown>>;
    }
  }
}

export {};
