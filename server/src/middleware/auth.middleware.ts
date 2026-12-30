import type { Role } from "@prisma/client";
import type { NextFunction, Request, RequestHandler, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/AppError.js";

function readUserId(header: string | undefined): number {
  const [scheme, token] = header?.split(" ") ?? [];

  if (scheme !== "Bearer" || !token) {
    throw new AppError(401, "Please log in first");
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ["HS256"] });

    if (typeof payload !== "string" && payload.sub) {
      return Number(payload.sub);
    }
  } catch {
    // An invalid or expired token is handled below
  }

  throw new AppError(401, "Your session is invalid or expired. Please log in again");
}

// Checks WHO is making the request
export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const id = readUserId(req.headers.authorization);

  // Read the user again, so disabled accounts and role changes apply at once
  const user = await prisma.user.findUnique({ where: { id } });

  if (!user || !user.isActive) {
    throw new AppError(401, "This account is no longer active");
  }

  req.user = {
    id: user.id,
    username: user.username,
    fullName: user.fullName,
    role: user.role,
  };
  next();
}

// Checks WHAT the user is allowed to do
export function authorize(...roles: Role[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      next(new AppError(403, "You do not have permission to do this"));
      return;
    }
    next();
  };
}