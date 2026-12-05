import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum([
    "development",
    "production",
    "test"
  ]).default("development"),

  PORT: z.coerce.number()
    .int()
    .min(1)
    .max(65535)
    .default(5000),

  DATABASE_URL: z.string().min(1),

  JWT_SECRET: z.string()
    .min(64)
    .refine(
      value => !/replace_with|YOUR_JWT/i.test(value),
      "Replace the placeholder JWT secret"
    ),

  BCRYPT_ROUNDS: z.coerce.number()
    .int()
    .min(12)
    .max(15)
    .default(12),

  CORS_ORIGINS: z.string().min(1),

  TRUST_PROXY_HOPS: z.coerce.number()
    .int()
    .min(0)
    .max(5)
    .default(0)
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error(
    "Invalid environment configuration:",
    result.error.issues.map(issue => ({
      field: issue.path.join("."),
      message: issue.message
    }))
  );

  process.exit(1);
}

export const env = result.data;