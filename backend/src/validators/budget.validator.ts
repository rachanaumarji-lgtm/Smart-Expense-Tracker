import { z } from "zod";

import { moneySchema } from "./transaction.validator";
import { paginationSchema } from "../utils/pagination";

const monthSchema = z.number()
  .int()
  .min(1)
  .max(12);

const yearSchema = z.number()
  .int()
  .min(2000)
  .max(2100);

const thresholdSchema = z.number()
  .int()
  .min(1)
  .max(100);

export const createBudgetSchema = z.object({
  categoryId: z.string().uuid(),

  amount: moneySchema,

  month: monthSchema,

  year: yearSchema,

  alertThreshold: thresholdSchema.default(80),

  alertsEnabled: z.boolean().default(true)
}).strict();

export const updateBudgetSchema = z.object({
  categoryId: z.string().uuid().optional(),

  amount: moneySchema.optional(),

  month: monthSchema.optional(),

  year: yearSchema.optional(),

  alertThreshold: thresholdSchema.optional(),

  alertsEnabled: z.boolean().optional()
}).strict().refine(
  data => Object.keys(data).length > 0,
  "Provide at least one field to update"
);

export const budgetQuerySchema =
  paginationSchema.extend({
    categoryId: z.string().uuid().optional(),

    month: z.coerce.number()
      .int()
      .min(1)
      .max(12)
      .optional(),

    year: z.coerce.number()
      .int()
      .min(2000)
      .max(2100)
      .optional()
  }).strict();

export const budgetIdSchema = z.object({
  id: z.string().uuid()
}).strict();

export type CreateBudgetInput = z.infer<
  typeof createBudgetSchema
>;

export type UpdateBudgetInput = z.infer<
  typeof updateBudgetSchema
>;

export type BudgetQuery = z.infer<
  typeof budgetQuerySchema
>;