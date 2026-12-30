import { z } from "zod";

function dateOnly(label: string) {
  return z.iso.date({ error: `${label} must be a date in YYYY-MM-DD format` });
}

// Query string of GET /api/reports/summary
export const reportQuerySchema = z
  .object({
    dateFrom: dateOnly("dateFrom").optional(),
    dateTo: dateOnly("dateTo").optional(),
  })
  .refine(
    (query) => !query.dateFrom || !query.dateTo || query.dateFrom <= query.dateTo,
    { message: "dateFrom cannot be later than dateTo", path: ["dateFrom"] }
  );

export type ReportQuery = z.infer<typeof reportQuerySchema>;