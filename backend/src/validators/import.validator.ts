import { z } from "zod";
import { DateTime } from "luxon";

import {
  moneySchema,
  currencySchema
} from "./transaction.validator";

const csvDateSchema = z.string()
  .trim()
  .regex(
    /^\d{4}-\d{2}-\d{2}$/,
    "Date must use YYYY-MM-DD format"
  )
  .refine(
    value => {
      const date = DateTime.fromISO(value, {
        zone: "UTC"
      });

      return (
        date.isValid &&
        date.toISODate() === value
      );
    },
    "Invalid calendar date"
  );

export const csvRowSchema = z.object({
  date: csvDateSchema,

  type: z.string()
    .trim()
    .toUpperCase()
    .pipe(z.enum(["INCOME", "EXPENSE"])),

  category: z.string()
    .trim()
    .min(1)
    .max(50),

  amount: z.string()
    .trim()
    .pipe(moneySchema),

  currency: z.string()
    .trim()
    .toUpperCase()
    .pipe(currencySchema),

  description: z.string()
    .trim()
    .max(500)
    .optional()
    .default("")
}).strict();

export type CsvRow = z.infer<
  typeof csvRowSchema
>;