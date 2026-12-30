import type { Request, Response } from "express";
import * as authService from "../services/auth.service.js";
import type { SuccessResponse } from "../types/api.types.js";
import type { AuthUser, LoginResult } from "../types/auth.types.js";
import { AppError } from "../utils/AppError.js";
import { validate } from "../utils/validate.js";
import { loginSchema } from "../validators/auth.validator.js";

export async function login(
  req: Request,
  res: Response<SuccessResponse<LoginResult>>
): Promise<void> {
  const input = validate(loginSchema, req.body);
  const data = await authService.login(input);
  res.status(200).json({ success: true, message: "Login successful", data });
}

// Returns the logged-in user (used by the frontend after a page refresh)
export function getMe(req: Request, res: Response<SuccessResponse<AuthUser>>): void {
  if (!req.user) {
    throw new AppError(401, "Please log in first");
  }
  res.status(200).json({ success: true, message: "Current user", data: req.user });
}