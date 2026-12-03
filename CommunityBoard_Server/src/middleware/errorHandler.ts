import type { ErrorRequestHandler, RequestHandler } from "express";
import { Prisma } from "../../generated/prisma/client.js";
import type { ApiErrorBody } from "../types/api.js";
import { HttpError } from "../utils/httpError.js";

export const notFound: RequestHandler = (req, _res, next) => {
  next(HttpError.notFound(`Route ${req.method} ${req.originalUrl} not found`));
};

const hasStringType = (err: unknown): err is { type: string } =>
  typeof err === "object" && err !== null && "type" in err && typeof err.type === "string";

function toHttpError(err: unknown): HttpError {
  if (err instanceof HttpError) return err;

  // Malformed JSON / oversized body from express.json()
  if (hasStringType(err)) {
    if (err.type === "entity.parse.failed") return HttpError.badRequest("Malformed JSON body");
    if (err.type === "entity.too.large") return new HttpError(413, "PAYLOAD_TOO_LARGE", "Request body is too large");
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case "P2025":
        return HttpError.notFound("Post not found");
      case "P2002":
        return HttpError.conflict("A record with this value already exists");
      default:
        return new HttpError(500, "DATABASE_ERROR", "Database request failed");
    }
  }
  if (err instanceof Prisma.PrismaClientInitializationError) {
    return new HttpError(503, "DATABASE_UNAVAILABLE", "Database is unavailable");
  }

  return new HttpError(500, "INTERNAL_SERVER_ERROR", "Something went wrong");
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const httpError = toHttpError(err);
  if (httpError.status >= 500) console.error(err);

  const body: ApiErrorBody = {
    error: {
      status: httpError.status,
      code: httpError.code,
      message: httpError.message,
      ...(httpError.details ? { details: httpError.details } : {}),
    },
  };
  res.status(httpError.status).json(body);
};
