import type { Request, RequestHandler } from "express";
import type { z } from "zod";
import type { ValidationIssue } from "../types/api.js";
import { HttpError } from "../utils/httpError.js";

type Source = "body" | "params" | "query";
type SchemaMap = Partial<Record<Source, z.ZodType>>;

const toIssues = (source: Source, error: z.ZodError): ValidationIssue[] =>
  error.issues.map((issue) => ({
    path: [source, ...issue.path.map(String)].join("."),
    message: issue.message,
  }));

/** Validates req.body / req.params / req.query with Zod before the controller runs. */
export const validate =
  (schemas: SchemaMap): RequestHandler =>
  (req, _res, next) => {
    const issues: ValidationIssue[] = [];
    const validated: Partial<Record<Source, unknown>> = {};

    for (const source of Object.keys(schemas) as Source[]) {
      const schema = schemas[source];
      if (!schema) continue;
      const result = schema.safeParse(req[source] ?? {});
      if (result.success) validated[source] = result.data;
      else issues.push(...toIssues(source, result.error));
    }

    if (issues.length > 0) return next(HttpError.badRequest("Validation failed", issues));
    req.validated = validated;
    next();
  };

/** Typed accessor for data produced by `validate`. The schema argument drives type inference. */
export function getValidated<T extends z.ZodType>(req: Request, source: Source, _schema: T): z.output<T> {
  if (!req.validated || !(source in req.validated)) {
    throw new Error(`Missing validated ${source}; did you forget the validate() middleware?`);
  }
  return req.validated[source] as z.output<T>;
}
