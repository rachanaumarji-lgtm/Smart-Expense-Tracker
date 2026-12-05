import { z } from "zod";
import { paginationSchema } from "../utils/pagination";

const nameSchema = z.string()
  .trim()
  .min(1)
  .max(50);

const colorSchema = z.string()
  .regex(/^#[0-9a-fA-F]{6}$/, "Invalid hex color");

const iconSchema = z.string()
  .trim()
  .min(1)
  .max(50);

export const createCategorySchema = z.object({
  name: nameSchema,

  type: z.enum(["INCOME", "EXPENSE"]),

  color: colorSchema.default("#64748b"),

  icon: iconSchema.default("wallet")
}).strict();

export const updateCategorySchema = z.object({
  name: nameSchema.optional(),
  color: colorSchema.optional(),
  icon: iconSchema.optional()
}).strict().refine(
  data => Object.keys(data).length > 0,
  "Provide at least one field to update"
);

export const categoryQuerySchema =
  paginationSchema.extend({
    type: z.enum(["INCOME", "EXPENSE"]).optional(),

    search: z.string()
      .trim()
      .max(100)
      .optional(),

    archived: z.enum(["true", "false"])
      .default("false")
      .transform(value => value === "true")
  }).strict();

export const categoryIdSchema = z.object({
  id: z.string().uuid()
}).strict();

export type CreateCategoryInput = z.infer<
  typeof createCategorySchema
>;

export type UpdateCategoryInput = z.infer<
  typeof updateCategorySchema
>;

export type CategoryQuery = z.infer<
  typeof categoryQuerySchema
>;