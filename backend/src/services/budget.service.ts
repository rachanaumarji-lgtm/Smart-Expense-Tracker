import { Budget, Prisma } from "@prisma/client";
import { DateTime } from "luxon";

import { prisma } from "../config/prisma";
import { HttpError } from "../utils/http-error";

export async function calculateBudgetUsage<
  T extends Budget
>(
  budget: T,
  timezone: string
) {
  const start = DateTime.fromObject(
    {
      year: budget.year,
      month: budget.month,
      day: 1
    },
    {
      zone: timezone
    }
  ).startOf("month");

  if (!start.isValid) {
    throw new HttpError(
      400,
      "Invalid budget period or timezone"
    );
  }

  const end = start.plus({ months: 1 });

  const result = await prisma.transaction.aggregate({
    where: {
      userId: budget.userId,
      categoryId: budget.categoryId,
      type: "EXPENSE",
      baseCurrency: budget.currency,

      date: {
        gte: start.toJSDate(),
        lt: end.toJSDate()
      }
    },

    _sum: {
      baseAmount: true
    }
  });

  const spent =
    result._sum.baseAmount ??
    new Prisma.Decimal(0);

  const remaining = budget.amount.minus(spent);

  const utilization = spent
    .div(budget.amount)
    .mul(100);

  let status = "SAFE";

  if (spent.gte(budget.amount)) {
    status = "LIMIT_REACHED";
  } else if (
    budget.alertsEnabled &&
    utilization.gte(budget.alertThreshold)
  ) {
    status = "WARNING";
  }

  return {
    ...budget,

    spent: spent.toFixed(4),

    remaining: remaining.toFixed(4),

    utilization: utilization.toFixed(2),

    isExceeded: spent.gt(budget.amount),

    status
  };
}