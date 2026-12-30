import bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env.js";
import { prisma } from "../config/prisma.js";
import type { LoginResult } from "../types/auth.types.js";
import { AppError } from "../utils/AppError.js";
import type { LoginInput } from "../validators/auth.validator.js";

export async function login({ username, password }: LoginInput): Promise<LoginResult> {
  const user = await prisma.user.findUnique({ where: { username } });
  const passwordMatches = user ? await bcrypt.compare(password, user.passwordHash) : false;

  // Same message for both cases, so nobody can guess which usernames exist
  if (!user || !passwordMatches || !user.isActive) {
    throw new AppError(401, "Invalid username or password");
  }

  const token = jwt.sign({}, env.JWT_SECRET, {
    subject: String(user.id),
    expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
  });

  return {
    token,
    user: { id: user.id, username: user.username, fullName: user.fullName, role: user.role },
  };
}