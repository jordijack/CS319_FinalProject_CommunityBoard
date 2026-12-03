import { Router } from "express";
import * as auth from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { loginSchema, registerSchema } from "../schemas/auth.schema.js";

export const authRouter = Router();

authRouter.post("/register", validate({ body: registerSchema }), auth.register); // 201 | 400 | 409 (email taken)
authRouter.post("/login", validate({ body: loginSchema }), auth.login); // 200 | 400 | 401
authRouter.get("/me", requireAuth, auth.me); // 200 | 401
