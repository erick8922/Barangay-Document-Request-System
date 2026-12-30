import { z } from "zod";

// Letters (including ñ), spaces, periods, apostrophes and hyphens
const NAME_PATTERN = /^[\p{L} .'-]+$/u;

function requiredName(label: string) {
  return z
    .string({ error: `${label} is required` })
    .trim()
    .min(1, `${label} is required`)
    .max(50, `${label} must be 50 characters or less`)
    .regex(NAME_PATTERN, `${label} contains invalid characters`);
}

// Optional text: missing, null or "" are all saved as null
function optionalText(label: string, max: number) {
  return z
    .string({ error: `${label} must be text` })
    .trim()
    .max(max, `${label} must be ${max} characters or less`)
    .nullish()
    .transform((value) => value || null);
}

const sexSchema = z.enum(["MALE", "FEMALE"], {
  error: "Sex must be MALE or FEMALE",
});

const civilStatusSchema = z.enum(["SINGLE", "MARRIED", "WIDOWED", "SEPARATED"], {
  error: "Civil status must be SINGLE, MARRIED, WIDOWED or SEPARATED",
});

// Used by both POST (create) and PUT (replace the whole record)
export const residentBodySchema = z.object(
  {
    firstName: requiredName("First name"),
    middleName: optionalText("Middle name", 50),
    lastName: requiredName("Last name"),
    suffix: optionalText("Suffix", 10),
    birthDate: z.iso
      .date({ error: "Birth date must be a real date in YYYY-MM-DD format" })
      .transform((value) => new Date(value))
      .refine((date) => date <= new Date(), "Birth date cannot be in the future")
      .refine((date) => date.getUTCFullYear() >= 1900, "Birth date is too old"),
    sex: sexSchema,
    civilStatus: civilStatusSchema,
    purok: z
      .string({ error: "Purok is required" })
      .trim()
      .min(1, "Purok is required")
      .max(50, "Purok must be 50 characters or less"),
    contactNumber: optionalText("Contact number", 13).refine(
      (value) => value === null || /^(09|\+639)\d{9}$/.test(value),
      "Contact number must look like 09171234567 or +639171234567"
    ),
  },
  { error: "Request body must be a JSON object" }
);

// Query string of GET /api/residents
export const residentQuerySchema = z.object({
  page: z.coerce.number().int().min(1, "Page must be 1 or higher").default(1),
  limit: z.coerce.number().int().min(1).max(100, "Limit cannot exceed 100").default(10),
  search: z.string().trim().max(100).optional(),
  sex: sexSchema.optional(),
  civilStatus: civilStatusSchema.optional(),
  purok: z.string().trim().max(50).optional(),
});

export const idParamSchema = z.object({
  id: z.coerce
    .number({ error: "ID must be a number" })
    .int("ID must be a whole number")
    .positive("ID must be a positive number"),
});

export type ResidentInput = z.infer<typeof residentBodySchema>;
export type ResidentQuery = z.infer<typeof residentQuerySchema>;