import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { attachUser } from "./middleware/auth.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import { logger } from "./middleware/logger.js";
import { authRouter } from "./routes/auth.routes.js";
import { postRouter } from "./routes/post.routes.js";

export const app = express();

// ---- Global middleware ----
app.use(cors({ origin: env.CORS_ORIGIN.split(",").map((o) => o.trim()) }));
app.use(express.json({ limit: "100kb" }));
app.use(logger);
// Responses depend on who is logged in (e.g. likedByMe), so the browser must not reuse
// one user's cached response for another. TanStack Query does the client-side caching.
app.use("/api", (_req, res, next) => {
  res.set("Cache-Control", "no-store");
  res.vary("Authorization");
  next();
});
app.use(attachUser); // Authorization: Bearer <jwt> -> req.user

// ---- Routes ----
app.get("/api/health", (_req, res) => {
  res.json({ data: { status: "ok", time: new Date().toISOString() } });
});
app.use("/api/auth", authRouter);
app.use("/api/posts", postRouter);

// ---- 404 + centralised error handling (must be last) ----
app.use(notFound);
app.use(errorHandler);
