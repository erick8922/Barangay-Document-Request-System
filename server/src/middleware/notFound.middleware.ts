import { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError.js";

// Runs when no route matched the request
export function notFound(req: Request, _res: Response, next: NextFunction): void {
  next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}