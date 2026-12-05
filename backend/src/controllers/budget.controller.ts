import type { Request, Response } from "express";
import { Prisma } from "@prisma/client";

import { prisma } from "../config/prisma";
import { HttpError } from "../utils/http-error";

import {
  getPagination,
  paginatedResponse
} from "../utils/pagination";

import {
  calculateBudgetUsage
} from "../services/budget.service";

import type {
  CreateBudgetInput,
  UpdateBudgetInput,
  BudgetQuery
} from "../validators/budget.validator";

async function getUserSettings(userId: string) {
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

  return user;
}

async function verifyExpenseCategory(
  userId: string,
  categoryId: string
) {
  const category = await prisma.category.findFirst({
    where: {
      id: categoryId,
      userId,
      type: "EXPENSE",
      isArchived: false
    }
  });

  if (!category) {
    throw new HttpError(
      400,
      "Invalid expense category"
    );
  }
}

export async function createBudget(
  req: Request,
  res: Response
): Promise<void> {
  const userId = req.userId!;

  const data =
    res.locals.validated.body as CreateBudgetInput;

  const user = await getUserSettings(userId);

  await verifyExpenseCategory(
    userId,
    data.categoryId
  );

  const budget = await prisma.budget.create({
    data: {
      ...data,
      userId,
      amount: new Prisma.Decimal(data.amount),
      currency: user.baseCurrency
    },

    include: {
      category: true
    }
  });

  const result = await calculateBudgetUsage(
    budget,
    user.timezone
  );

  res.status(201).json({
    success: true,
    data: result
  });
}

export async function getBudgets(
  req: Request,
  res: Response
): Promise<void> {
  const userId = req.userId!;

  const query =
    res.locals.validated.query as BudgetQuery;

  const user = await getUserSettings(userId);

  const where: Prisma.BudgetWhereInput = {
    userId
  };

  if (query.categoryId) {
    where.categoryId = query.categoryId;
  }

  if (query.month) {
    where.month = query.month;
  }

  if (query.year) {
    where.year = query.year;
  }

  const [budgets, total] =
    await prisma.$transaction([
      prisma.budget.findMany({
        where,

        ...getPagination(
          query.page,
          query.limit
        ),

        include: {
          category: true
        },

        orderBy: [
          { year: "desc" },
          { month: "desc" },
          { id: "asc" }
        ]
      }),

      prisma.budget.count({ where })
    ]);

  const results = await Promise.all(
    budgets.map(budget =>
      calculateBudgetUsage(
        budget,
        user.timezone
      )
    )
  );

  res.json(
    paginatedResponse(
      results,
      total,
      query.page,
      query.limit
    )
  );
}

export async function getBudget(
  req: Request,
  res: Response
): Promise<void> {
  const userId = req.userId!;
  const { id } = res.locals.validated.params;

  const user = await getUserSettings(userId);

  const budget = await prisma.budget.findFirst({
    where: {
      id,
      userId
    },

    include: {
      category: true
    }
  });

  if (!budget) {
    throw new HttpError(404, "Budget not found");
  }

  const result = await calculateBudgetUsage(
    budget,
    user.timezone
  );

  res.json({
    success: true,
    data: result
  });
}

export async function updateBudget(
  req: Request,
  res: Response
): Promise<void> {
  const userId = req.userId!;
  const { id } = res.locals.validated.params;

  const data =
    res.locals.validated.body as UpdateBudgetInput;

  const user = await getUserSettings(userId);

  const existing = await prisma.budget.findFirst({
    where: {
      id,
      userId
    }
  });

  if (!existing) {
    throw new HttpError(404, "Budget not found");
  }

  if (
    data.categoryId &&
    data.categoryId !== existing.categoryId
  ) {
    await verifyExpenseCategory(
      userId,
      data.categoryId
    );
  }

  const budget = await prisma.budget.update({
    where: {
      id,
      userId,
      updatedAt: existing.updatedAt
    },

    data: {
      ...data,

      amount: data.amount !== undefined
        ? new Prisma.Decimal(data.amount)
        : undefined
    },

    include: {
      category: true
    }
  });

  const result = await calculateBudgetUsage(
    budget,
    user.timezone
  );

  res.json({
    success: true,
    data: result
  });
}

export async function deleteBudget(
  req: Request,
  res: Response
): Promise<void> {
  const { id } = res.locals.validated.params;

  await prisma.budget.delete({
    where: {
      id,
      userId: req.userId!
    }
  });

  res.json({
    success: true,
    message: "Budget deleted successfully"
  });
}