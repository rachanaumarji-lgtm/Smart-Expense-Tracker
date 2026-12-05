import type { Request, Response } from "express";
import { Prisma, TransactionType } from "@prisma/client";

import { prisma } from "../config/prisma";
import { HttpError } from "../utils/http-error";
import { convertCurrency } from "../services/exchange-rate.service";
import { convertToBaseCurrency } from "../utils/currency";

import {
  getPagination,
  paginatedResponse
} from "../utils/pagination";

import type {
  CreateTransactionInput,
  UpdateTransactionInput,
  TransactionQuery
} from "../validators/transaction.validator";

async function verifyCategory(
  userId: string,
  categoryId: string,
  type: TransactionType
) {
  const category = await prisma.category.findFirst({
    where: {
      id: categoryId,
      userId,
      type,
      isArchived: false
    }
  });

  if (!category) {
    throw new HttpError(
      400,
      "Invalid or archived category"
    );
  }
}

function verifyDate(date: Date) {
  if (
    !Number.isFinite(date.getTime()) ||
    date.getTime() > Date.now()
  ) {
    throw new HttpError(
      400,
      "Invalid or future transaction date"
    );
  }
}

export async function createTransaction(
  req: Request,
  res: Response
): Promise<void> {
  const userId = req.userId!;

  const data =
    res.locals.validated.body as CreateTransactionInput;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { baseCurrency: true }
  });

  if (!user) {
    throw new HttpError(401, "User not found");
  }

  await verifyCategory(
    userId,
    data.categoryId,
    data.type
  );

  const date = data.date
    ? new Date(data.date)
    : new Date();

  verifyDate(date);

  const conversion = await convertCurrency(
    data.amount,
    data.currency,
    user.baseCurrency,
    date
  );

  const transaction = await prisma.transaction.create({
    data: {
      userId,
      categoryId: data.categoryId,
      type: data.type,
      amount: new Prisma.Decimal(data.amount),
      currency: data.currency,
      description: data.description,
      date,
      ...conversion
    },

    include: {
      category: true
    }
  });

  res.status(201).json({
    success: true,
    data: transaction
  });
}

export async function getTransactions(
  req: Request,
  res: Response
): Promise<void> {
  const query =
    res.locals.validated.query as TransactionQuery;

  const where: Prisma.TransactionWhereInput = {
    userId: req.userId!
  };

  if (query.type) {
    where.type = query.type;
  }

  if (query.categoryId) {
    where.categoryId = query.categoryId;
  }

  if (query.currency) {
    where.currency = query.currency;
  }

  if (query.search) {
    where.OR = [
      {
        description: {
          contains: query.search,
          mode: "insensitive"
        }
      },
      {
        category: {
          name: {
            contains: query.search,
            mode: "insensitive"
          }
        }
      }
    ];
  }

  if (query.from || query.to) {
    where.date = {
      ...(query.from
        ? { gte: new Date(query.from) }
        : {}),

      ...(query.to
        ? { lte: new Date(query.to) }
        : {})
    };
  }

  const direction =
    query.sort === "oldest" ? "asc" : "desc";

  const [transactions, total] =
    await prisma.$transaction([
      prisma.transaction.findMany({
        where,

        ...getPagination(query.page, query.limit),

        include: {
          category: true
        },

        orderBy: [
          { date: direction },
          { id: direction }
        ]
      }),

      prisma.transaction.count({ where })
    ]);

  res.json(
    paginatedResponse(
      transactions,
      total,
      query.page,
      query.limit
    )
  );
}

export async function getTransaction(
  req: Request,
  res: Response
): Promise<void> {
  const { id } = res.locals.validated.params;

  const transaction =
    await prisma.transaction.findFirst({
      where: {
        id,
        userId: req.userId!
      },

      include: {
        category: true
      }
    });

  if (!transaction) {
    throw new HttpError(
      404,
      "Transaction not found"
    );
  }

  res.json({
    success: true,
    data: transaction
  });
}

export async function updateTransaction(
  req: Request,
  res: Response
): Promise<void> {
  const userId = req.userId!;
  const { id } = res.locals.validated.params;

  const data =
    res.locals.validated.body as UpdateTransactionInput;

  const existing =
    await prisma.transaction.findFirst({
      where: { id, userId }
    });

  if (!existing) {
    throw new HttpError(
      404,
      "Transaction not found"
    );
  }

  const categoryId =
    data.categoryId ?? existing.categoryId;

  const type = data.type ?? existing.type;

  const amount =
    data.amount ?? existing.amount.toString();

  const currency =
    data.currency ?? existing.currency;

  const date = data.date
    ? new Date(data.date)
    : existing.date;

  if (
    categoryId !== existing.categoryId ||
    type !== existing.type
  ) {
    await verifyCategory(
      userId,
      categoryId,
      type
    );
  }

  verifyDate(date);

  let conversion = {
    baseAmount: existing.baseAmount,
    baseCurrency: existing.baseCurrency,
    exchangeRate: existing.exchangeRate,
    exchangeRateDate: existing.exchangeRateDate,
    exchangeRateSource: existing.exchangeRateSource
  };

  if (
    currency !== existing.currency ||
    date.getTime() !== existing.date.getTime()
  ) {
    conversion = await convertCurrency(
      amount,
      currency,
      existing.baseCurrency,
      date
    );

  } else if (data.amount !== undefined) {
    conversion.baseAmount = convertToBaseCurrency(
      amount,
      existing.exchangeRate
    );
  }

  const transaction =
    await prisma.transaction.update({
      where: {
        id,
        userId,
        updatedAt: existing.updatedAt
      },

      data: {
        categoryId,
        type,
        amount: new Prisma.Decimal(amount),
        currency,
        date,
        description:
          data.description !== undefined
            ? data.description
            : existing.description,

        ...conversion
      },

      include: {
        category: true
      }
    });

  res.json({
    success: true,
    data: transaction
  });
}

export async function deleteTransaction(
  req: Request,
  res: Response
): Promise<void> {
  const { id } = res.locals.validated.params;

  await prisma.transaction.delete({
    where: {
      id,
      userId: req.userId!
    }
  });

  res.json({
    success: true,
    message: "Transaction deleted successfully"
  });
}