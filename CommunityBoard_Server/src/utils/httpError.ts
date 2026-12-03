import type { ValidationIssue } from "../types/api.js";

export class HttpError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: ValidationIssue[] | undefined;

  constructor(status: number, code: string, message: string, details?: ValidationIssue[]) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.code = code;
    this.details = details;
  }

  static badRequest(message: string, details?: ValidationIssue[]): HttpError {
    return new HttpError(400, "BAD_REQUEST", message, details);
  }
  static unauthorized(message = "Authentication required"): HttpError {
    return new HttpError(401, "UNAUTHORIZED", message);
  }
  static forbidden(message = "You do not have permission to perform this action"): HttpError {
    return new HttpError(403, "FORBIDDEN", message);
  }
  static notFound(message = "Resource not found"): HttpError {
    return new HttpError(404, "NOT_FOUND", message);
  }
  static conflict(message: string): HttpError {
    return new HttpError(409, "CONFLICT", message);
  }
}
