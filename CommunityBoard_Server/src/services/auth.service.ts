import { Prisma } from "../../generated/prisma/client.js";
import { signToken } from "../lib/jwt.js";
import { DUMMY_PASSWORD_HASH, hashPassword, verifyPassword } from "../lib/password.js";
import { prisma } from "../lib/prisma.js";
import type { LoginInput, RegisterInput } from "../schemas/auth.schema.js";
import type { AuthResponse, PublicUser } from "../types/auth.js";
import { HttpError } from "../utils/httpError.js";

/** Columns that are safe to send to the client (password hash excluded). */
const publicUserSelect = {
  id: true,
  email: true,
  displayName: true,
  createdAt: true,
} as const satisfies Prisma.UserSelect;

export async function register(input: RegisterInput): Promise<AuthResponse> {
  const passwordHash = await hashPassword(input.password);
  try {
    const user: PublicUser = await prisma.user.create({
      data: { email: input.email, displayName: input.displayName, passwordHash },
      select: publicUserSelect,
    });
    return { user, token: signToken(user) };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw HttpError.conflict("This email is already registered");
    }
    throw error;
  }
}

export async function login(input: LoginInput): Promise<AuthResponse> {
  const record = await prisma.user.findUnique({ where: { email: input.email } });
  // Always run the hash check (against a dummy when the user doesn't exist) so the response time
  // doesn't reveal which emails are registered; the error message is identical in both cases.
  const ok = await verifyPassword(input.password, record?.passwordHash ?? (await DUMMY_PASSWORD_HASH));
  if (!record || !ok) throw HttpError.unauthorized("Invalid email or password");

  const user: PublicUser = {
    id: record.id,
    email: record.email,
    displayName: record.displayName,
    createdAt: record.createdAt,
  };
  return { user, token: signToken(user) };
}

/** Fresh profile from the DB (the display name may have changed since the token was issued). */
export async function getUserById(id: number): Promise<PublicUser> {
  const user = await prisma.user.findUnique({ where: { id }, select: publicUserSelect });
  if (!user) throw HttpError.unauthorized("Account no longer exists");
  return user;
}
