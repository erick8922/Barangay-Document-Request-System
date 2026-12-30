import { z } from "zod";

export const loginSchema = z.object(
  {
    username: z.string({ error: "Username is required" }).trim().min(1, "Username is required"),
    password: z.string({ error: "Password is required" }).min(1, "Password is required"),
  },
  { error: "Request body must be a JSON object" }
);

export type LoginInput = z.infer<typeof loginSchema>;