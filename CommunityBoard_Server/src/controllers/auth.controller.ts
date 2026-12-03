import type { Request, Response } from "express";
import { getValidated } from "../middleware/validate.js";
import { loginSchema, registerSchema } from "../schemas/auth.schema.js";
import * as authService from "../services/auth.service.js";
import type { ApiSuccess } from "../types/api.js";
import type { AuthResponse, PublicUser } from "../types/auth.js";
import { HttpError } from "../utils/httpError.js";

export async function register(req: Request, res: Response<ApiSuccess<AuthResponse>>): Promise<void> {
  const body = getValidated(req, "body", registerSchema);
  res.status(201).json({ data: await authService.register(body) });
}

export async function login(req: Request, res: Response<ApiSuccess<AuthResponse>>): Promise<void> {
  const body = getValidated(req, "body", loginSchema);
  res.json({ data: await authService.login(body) });
}

export async function me(req: Request, res: Response<ApiSuccess<PublicUser>>): Promise<void> {
  if (!req.user) throw HttpError.unauthorized();
  res.json({ data: await authService.getUserById(req.user.id) });
}
