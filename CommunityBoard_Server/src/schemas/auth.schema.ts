import { z } from "zod";

/** Trimmed + lower-cased before validation, so "Somchai@Mail.com " and "somchai@mail.com" are the same account. */
const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, "Email must be at most 254 characters")
  .pipe(z.email("Please enter a valid email address"));

// Kept short for an easy demo; the password is still hashed with scrypt before it is stored.
const newPasswordSchema = z
  .string()
  .min(4, "Password must be at least 4 characters")
  .max(72, "Password must be at most 72 characters");

export const registerSchema = z.object({
  email: emailSchema,
  displayName: z
    .string()
    .trim()
    .min(2, "Display name must be at least 2 characters")
    .max(50, "Display name must be at most 50 characters"),
  password: newPasswordSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required"),
});

export type RegisterInput = z.output<typeof registerSchema>;
export type LoginInput = z.output<typeof loginSchema>;
