import { z } from "zod";

const fields = {
  name: z
    .string({ error: "Name is required" })
    .trim()
    .min(3, "Name must be at least 3 characters")
    .max(100, "Name must be 100 characters or less"),
  description: z
    .string({ error: "Description must be text" })
    .trim()
    .max(191, "Description must be 191 characters or less")
    .nullish()
    .transform((value) => value || null),
  fee: z
    .number({ error: "Fee must be a number" })
    .min(0, "Fee cannot be negative")
    .max(100000, "Fee is too large")
    .multipleOf(0.01, "Fee can only have 2 decimal places"),
};

const isActive = z.boolean({ error: "isActive must be true or false" });
const bodyError = { error: "Request body must be a JSON object" };

// POST: a new document type is active unless stated otherwise
export const createDocumentTypeSchema = z.object(
  { ...fields, fee: fields.fee.default(0), isActive: isActive.default(true) },
  bodyError
);

// PUT replaces the record, so fee and isActive must be sent
export const updateDocumentTypeSchema = z.object({ ...fields, isActive }, bodyError);

// Query string of GET /api/document-types
export const documentTypeQuerySchema = z.object({
  page: z.coerce.number().int().min(1, "Page must be 1 or higher").default(1),
  limit: z.coerce.number().int().min(1).max(100, "Limit cannot exceed 100").default(10),
  search: z.string().trim().max(100).optional(),
  // Query values are text, so "true" and "false" are converted to booleans
  isActive: z
    .enum(["true", "false"], { error: "isActive must be true or false" })
    .transform((value) => value === "true")
    .optional(),
});

export type DocumentTypeInput = z.infer<typeof createDocumentTypeSchema>;
export type DocumentTypeQuery = z.infer<typeof documentTypeQuerySchema>;