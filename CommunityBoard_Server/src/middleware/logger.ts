import type { RequestHandler } from "express";

/** Minimal request logger: METHOD /path STATUS - 12.3ms */
export const logger: RequestHandler = (req, res, next) => {
  const start = process.hrtime.bigint();
  res.on("finish", () => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} - ${ms.toFixed(1)}ms`);
  });
  next();
};
