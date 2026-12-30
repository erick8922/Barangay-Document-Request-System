import { Prisma } from "@prisma/client";
import { NextFunction, Request, Response } from "express";
import { ErrorResponse } from "../types/api.types.js";
import { AppError } from "../utils/AppError.js";

// express.json() adds these properties to the errors it throws
function isBodyParserError(
  error: unknown
): error is Error & { status: number; type: string } {
  return error instanceof Error && "status" in error && "type" in error;
}

// Turns known database errors into clear messages
function fromPrismaError(error: unknown): AppError | null {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError)) {
    return null;
  }

  switch (error.code) {
    case "P2002": // a unique value already exists
      return new AppError(400, "This record already exists");
    case "P2003": // other records still point to this one
      return new AppError(400, "Cannot delete: this record has document requests");
    case "P2025": // the record to update or delete was not found
      return new AppError(404, "Record not found");
    default:
      return null;
  }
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

  const knownError = error instanceof AppError ? error : fromPrismaError(error);

  if (knownError) {
    res.status(knownError.statusCode).json({
      success: false,
      message: knownError.message,
      errors: knownError.errors,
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