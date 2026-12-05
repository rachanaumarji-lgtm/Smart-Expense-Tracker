import { z } from "zod";
import { Prisma } from "@prisma/client";

import { paginationSchema } from "../utils/pagination";
import { currencySchema } from "./auth.validator";

export { currencySchema };

export const moneySchema = z
  .string()
  .regex(
    /^\d{1,16}(\.\d{1,4})?$/,
    "Invalid amount format"
  )
  .refine((value) => {
    try {
      return new Prisma.Decimal(value).gt(0);
    } catch {
      return false;
    }
  }, "Amount must be greater than zero");

export const dateSchema = z.string()
  .datetime({ offset: true })
  .refine(
    value => Number.isFinite(Date.parse(value)),
    "Invalid date"
  );

export const createTransactionSchema = z.object({
  categoryId: z.string().uuid(),

  type: z.enum(["INCOME", "EXPENSE"]),

  amount: moneySchema,

  currency: currencySchema,

  description: z.string()
    .trim()
    .max(500)
    .nullable()
    .optional(),

  date: dateSchema.optional()
}).strict();

export const updateTransactionSchema =
  createTransactionSchema.partial().refine(
    data => Object.keys(data).length > 0,
    "Provide at least one field to update"
  );

export const transactionQuerySchema =
  paginationSchema.extend({
    type: z.enum(["INCOME", "EXPENSE"]).optional(),

    categoryId: z.string().uuid().optional(),

    currency: currencySchema.optional(),

    search: z.string()
      .trim()
      .max(100)
      .optional(),

    from: dateSchema.optional(),

    to: dateSchema.optional(),

    sort: z.enum(["newest", "oldest"])
      .default("newest")
  }).strict().refine(
    data =>
      !data.from ||
      !data.to ||
      new Date(data.from) <= new Date(data.to),

    "Start date must be before or equal to end date"
  );

export const transactionIdSchema = z.object({
  id: z.string().uuid()
}).strict();

export type CreateTransactionInput = z.infer<
  typeof createTransactionSchema
>;

export type UpdateTransactionInput = z.infer<
  typeof updateTransactionSchema
>;

export type TransactionQuery = z.infer<
  typeof transactionQuerySchema
>;