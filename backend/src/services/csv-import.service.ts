import { parse } from "csv-parse/sync";
import { Prisma } from "@prisma/client";
import { DateTime } from "luxon";

import { prisma } from "../config/prisma";
import { HttpError } from "../utils/http-error";
import { csvRowSchema } from "../validators/import.validator";
import { convertCurrency } from "./exchange-rate.service";

const MAX_ROWS = 500;

const requiredHeaders = [
  "date",
  "type",
  "category",
  "amount",
  "currency"
];

const allowedHeaders = [
  ...requiredHeaders,
  "description"
];

export async function importTransactions(
  userId: string,
  buffer: Buffer
) {
  let records: Record<string, string>[];

  try {
    const content = new TextDecoder(
      "utf-8",
      { fatal: true }
    ).decode(buffer);

    records = parse(content, {
      bom: true,
      trim: true,
      skip_empty_lines: true,
      relax_column_count: false,
      max_record_size: 10000,
      to: MAX_ROWS + 1,

      columns: (headers: string[]) => {
        const normalized = headers.map(
          header => header.trim().toLowerCase()
        );

        if (
          new Set(normalized).size !== normalized.length ||
          requiredHeaders.some(
            header => !normalized.includes(header)
          ) ||
          normalized.some(
            header => !allowedHeaders.includes(header)
          )
        ) {
          throw new Error("Invalid CSV headers");
        }

        return normalized;
      }
    });

  } catch {
    throw new HttpError(
      400,
      "Invalid CSV format or headers"
    );
  }

  if (records.length === 0) {
    throw new HttpError(
      400,
      "CSV file contains no transactions"
    );
  }

  if (records.length > MAX_ROWS) {
    throw new HttpError(
      400,
      "Maximum 500 transactions per import"
    );
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },

    select: {
      baseCurrency: true,
      timezone: true
    }
  });

  if (!user) {
    throw new HttpError(401, "User not found");
  }

  const categories = await prisma.category.findMany({
    where: {
      userId,
      isArchived: false
    }
  });

  const validTransactions:
    Prisma.TransactionCreateManyInput[] = [];

  const errors: {
    row: number;
    message: string;
  }[] = [];

  const conversionCache = new Map<
    string,
    Awaited<ReturnType<typeof convertCurrency>>
  >();

  for (let i = 0; i < records.length; i++) {
    try {
      const result = csvRowSchema.safeParse(
        records[i]
      );

      if (!result.success) {
        throw new HttpError(
          400,
          result.error.issues.map(
            issue =>
              `${issue.path.join(".")}: ${issue.message}`
          ).join("; ")
        );
      }

      const row = result.data;

      const matches = categories.filter(
        category =>
          category.name.toLowerCase() ===
            row.category.toLowerCase() &&
          category.type === row.type
      );

      if (matches.length !== 1) {
        throw new HttpError(
          400,
          "Category not found or ambiguous"
        );
      }

      const category = matches[0];

      const date = DateTime.fromISO(row.date, {
        zone: user.timezone
      }).startOf("day").toJSDate();

      if (
        !Number.isFinite(date.getTime()) ||
        date.getTime() > Date.now()
      ) {
        throw new HttpError(
          400,
          "Invalid or future transaction date"
        );
      }

      const cacheKey = [
        row.amount,
        row.currency,
        user.baseCurrency,
        date.toISOString()
      ].join("|");

      let conversion = conversionCache.get(cacheKey);

      if (!conversion) {
        conversion = await convertCurrency(
          row.amount,
          row.currency,
          user.baseCurrency,
          date
        );

        conversionCache.set(
          cacheKey,
          conversion
        );
      }

      validTransactions.push({
        userId,
        categoryId: category.id,
        type: row.type,
        amount: new Prisma.Decimal(row.amount),
        currency: row.currency,
        description: row.description || null,
        date,
        ...conversion
      });

    } catch (error) {
      errors.push({
        row: i + 2,

        message: error instanceof HttpError
          ? error.message
          : "Unable to process transaction"
      });
    }
  }

  let imported = 0;

  if (validTransactions.length > 0) {
    const result = await prisma.transaction.createMany({
      data: validTransactions
    });

    imported = result.count;
  }

  return {
    totalRows: records.length,
    imported,
    failed: errors.length,
    errors
  };
}