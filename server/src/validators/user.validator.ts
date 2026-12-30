import { z } from "zod";

// bcrypt only reads the first 72 bytes of a password
const password = z
  .string({ error: "Password is required" })
  .min(8, "Password must be at least 8 characters")
  .refine((value) => Buffer.byteLength(value) <= 72, "Password is too long");

const fields = {
  username: z
    .string({ error: "Username is required" })
    .trim()
    .min(4, "Username must be at least 4 characters")
    .max(30, "Username must be 30 characters or less")
    .regex(/^[A-Za-z0-9._]+$/, "Username can only use letters, numbers, . and _"),
  fullName: z
    .string({ error: "Full name is required" })
    .trim()
    .min(2, "Full name is required")
    .max(100, "Full name must be 100 characters or less"),
  role: z.enum(["ADMIN", "STAFF"], { error: "Role must be ADMIN or STAFF" }),
};

const isActive = z.boolean({ error: "isActive must be true or false" });
const bodyError = { error: "Request body must be a JSON object" };

export const createUserSchema = z.object(
  { ...fields, password, isActive: isActive.default(true) },
  bodyError
);

// On update, the password is changed only when it is sent
export const updateUserSchema = z.object(
  { ...fields, password: password.optional(), isActive },
  bodyError
);

export const userQuerySchema = z.object({
  page: z.coerce.number().int().min(1, "Page must be 1 or higher").default(1),
  limit: z.coerce.number().int().min(1).max(100, "Limit cannot exceed 100").default(10),
  search: z.string().trim().max(100).optional(),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type UserQuery = z.infer<typeof userQuerySchema>;