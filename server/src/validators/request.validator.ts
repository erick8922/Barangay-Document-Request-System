import { z } from "zod";

function positiveId(label: string) {
  return z
    .number({ error: `${label} is required and must be a number` })
    .int(`${label} must be a whole number`)
    .positive(`${label} must be a positive number`);
}

const statusSchema = z.enum(["PENDING", "APPROVED", "REJECTED", "RELEASED"], {
  error: "Status must be PENDING, APPROVED, REJECTED or RELEASED",
});

function dateOnly(label: string) {
  return z.iso.date({ error: `${label} must be a date in YYYY-MM-DD format` });
}

// Used by POST (create) and PUT (edit a pending request)
export const requestBodySchema = z.object(
  {
    residentId: positiveId("Resident ID"),
    documentTypeId: positiveId("Document type ID"),
    purpose: z
      .string({ error: "Purpose is required" })
      .trim()
      .min(5, "Purpose must be at least 5 characters")
      .max(191, "Purpose must be 191 characters or less"),
  },
  { error: "Request body must be a JSON object" }
);

// PATCH status: a reason is required only when rejecting
export const statusBodySchema = z.discriminatedUnion(
  "status",
  [
    z.object({ status: z.literal("APPROVED") }),
    z.object({ status: z.literal("RELEASED") }),
    z.object({
      status: z.literal("REJECTED"),
      rejectionReason: z
        .string({ error: "Rejection reason is required" })
        .trim()
        .min(5, "Rejection reason must be at least 5 characters")
        .max(191, "Rejection reason must be 191 characters or less"),
    }),
  ],
  { error: "Status must be APPROVED, REJECTED or RELEASED" }
);

// Query string of GET /api/requests
export const requestQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1, "Page must be 1 or higher").default(1),
    limit: z.coerce.number().int().min(1).max(100, "Limit cannot exceed 100").default(10),
    search: z.string().trim().max(100).optional(),
    status: statusSchema.optional(),
    residentId: z.coerce.number().int().positive().optional(),
    documentTypeId: z.coerce.number().int().positive().optional(),
    dateFrom: dateOnly("dateFrom").optional(),
    dateTo: dateOnly("dateTo").optional(),
  })
  .refine(
    (query) => !query.dateFrom || !query.dateTo || query.dateFrom <= query.dateTo,
    { message: "dateFrom cannot be later than dateTo", path: ["dateFrom"] }
  );

export type RequestInput = z.infer<typeof requestBodySchema>;
export type StatusInput = z.infer<typeof statusBodySchema>;
export type RequestQuery = z.infer<typeof requestQuerySchema>;