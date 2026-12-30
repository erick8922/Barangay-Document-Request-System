import { z } from "zod";
import { AppError } from "./AppError.js";

// Checks data against a Zod schema. Returns clean data, or throws a 400 error.
export function validate<T extends z.ZodType>(schema: T, data: unknown): z.output<T> {
  const result = schema.safeParse(data);

  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.join(".") || "body",
      message: issue.message,
    }));

    throw new AppError(400, "Validation failed", errors);
  }

  return result.data;
}