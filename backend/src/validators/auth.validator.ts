import { z } from "zod";
import { IANAZone } from "luxon";

export const currencySchema = z.enum([
  "INR", "USD", "EUR", "GBP", "JPY",
  "CAD", "AUD", "AED", "SGD"
]);

const emailSchema = z.string()
  .trim()
  .toLowerCase()
  .email()
  .max(254);

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),

  email: emailSchema,

  password: z.string()
    .min(12)
    .refine(
      value => Buffer.byteLength(value, "utf8") <= 72,
      "Password must not exceed 72 bytes"
    ),

  baseCurrency: currencySchema.default("INR"),

  timezone: z.string()
    .refine(
      value => IANAZone.isValidZone(value),
      "Invalid timezone"
    )
    .default("Asia/Kolkata")
}).strict();

export const loginSchema = z.object({
  email: emailSchema,

  password: z.string()
    .min(1)
    .refine(
      value => Buffer.byteLength(value, "utf8") <= 72,
      "Invalid password length"
    )
}).strict();

export type RegisterInput = z.infer<
  typeof registerSchema
>;

export type LoginInput = z.infer<
  typeof loginSchema
>;