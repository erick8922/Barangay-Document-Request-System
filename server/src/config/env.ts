import dotenv from "dotenv";
import { z } from "zod";

// Read the .env file into process.env
dotenv.config({ quiet: true });

// The rules every environment variable must follow
const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  CLIENT_URL: z.url().default("http://localhost:5173"),
  DATABASE_URL: z
    .string({ error: "DATABASE_URL is missing in .env" })
    .startsWith("mysql://", "DATABASE_URL must start with mysql://"),
  JWT_SECRET: z
    .string({ error: "JWT_SECRET is missing in .env" })
    .min(32, "JWT_SECRET must be at least 32 characters"),
  JWT_EXPIRES_IN: z.string().regex(/^\d+[smhd]$/, "Use a value like 8h or 1d").default("8h"),
});

const result = envSchema.safeParse(process.env);

// Stop the server early if the configuration is wrong
if (!result.success) {
  console.error("Invalid environment variables:");
  console.error(z.prettifyError(result.error));
  process.exit(1);
}

export const env = result.data;