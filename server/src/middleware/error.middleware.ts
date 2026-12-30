import { NextFunction, Request, Response } from "express";
import { ErrorResponse } from "../types/api.types.js";
import { AppError } from "../utils/AppError.js";

// express.json() adds these properties to the errors it throws
function isBodyParserError(
  error: unknown
): error is Error & { status: number; type: string } {
  return error instanceof Error && "status" in error && "type" in error;
}

// Central place where every error becomes a JSON response.
// Express knows this is an error handler because it has 4 parameters.
export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response<ErrorResponse>,
  next: NextFunction
): void {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
      errors: error.errors,
    });
    return;
  }

  // Bad request body, such as broken JSON or a body that is too large
  if (isBodyParserError(error) && error.status < 500) {
    res.status(error.status).json({
      success: false,
      message:
        error.type === "entity.parse.failed"
          ? "Request body is not valid JSON"
          : error.message,
    });
    return;
  }

  // Unexpected error: log the details, but do not show them to the user
  console.error(error);
  res.status(500).json({ success: false, message: "Internal server error" });
}