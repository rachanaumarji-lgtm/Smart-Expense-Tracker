import { Prisma } from "@prisma/client";
import { DateTime } from "luxon";

import { prisma } from "../config/prisma";
import { HttpError } from "../utils/http-error";

export async function getMonthlySummary(
  userId: string,
  year?: number,
  month?: number
) {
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

  const timezone =
    user.timezone || "UTC";

  const now =
    DateTime.now().setZone(timezone);

  if (!now.isValid) {
    throw new HttpError(400, "Invalid timezone");
  }

  const selectedMonth = DateTime.fromObject(
    {
      year: year ?? now.year,
      month: month ?? now.month,
      day: 1
    },
    {
      zone: timezone
    }
  ).startOf("month");

  if (!selectedMonth.isValid) {
    throw new HttpError(400, "Invalid month or year");
  }

  const startDate =
    selectedMonth.toJSDate();

  const endDate =
    selectedMonth.plus({ months: 1 }).toJSDate();

  const where = {
    userId,
    baseCurrency: user.baseCurrency,

    date: {
      gte: startDate,
      lt: endDate
    }
  };

  const totals = await prisma.transaction.groupBy({
    by: ["type"],
    where,

    _sum: {
      baseAmount: true
    },

    _count: {
      _all: true
    }
  });

  const income =
    totals.find(
      item => item.type === "INCOME"
    )?._sum.baseAmount ??
    new Prisma.Decimal(0);

  const expenses =
    totals.find(
      item => item.type === "EXPENSE"
    )?._sum.baseAmount ??
    new Prisma.Decimal(0);

  const balance =
    income.minus(expenses);

  const savingsRate = income.gt(0)
    ? balance.div(income).mul(100).toFixed(2)
    : null;

  const transactionCount = totals.reduce(
    (sum, item) => sum + item._count._all,
    0
  );

  const categoryTotals =
    await prisma.transaction.groupBy({
      by: ["categoryId"],

      where: {
        ...where,
        type: "EXPENSE"
      },

      _sum: {
        baseAmount: true
      },

      orderBy: {
        _sum: {
          baseAmount: "desc"
        }
      }
    });

  const categories =
    await prisma.category.findMany({
      where: {
        userId,

        id: {
          in: categoryTotals.map(
            item => item.categoryId
          )
        }
      },

      select: {
        id: true,
        name: true,
        color: true
      }
    });

  const categoryMap = new Map(
    categories.map(category => [
      category.id,
      category
    ])
  );

  const categoryBreakdown =
    categoryTotals.map(item => {
      const category =
        categoryMap.get(item.categoryId);

      const amount =
        item._sum.baseAmount ??
        new Prisma.Decimal(0);

      return {
        categoryId: item.categoryId,

        name:
          category?.name || "Unknown Category",

        color:
          category?.color || "#64748b",

        amount: amount.toString(),

        percentage: expenses.gt(0)
          ? amount.div(expenses).mul(100).toFixed(2)
          : "0.00"
      };
    });

  const months = Array.from(
    { length: 6 },

    (_, index) =>
      selectedMonth.minus({
        months: 5 - index
      })
  );

  const monthlyTrend = await Promise.all(
    months.map(async currentMonth => {
      const monthTotals =
        await prisma.transaction.groupBy({
          by: ["type"],

          where: {
            userId,
            baseCurrency: user.baseCurrency,

            date: {
              gte: currentMonth.toJSDate(),

              lt: currentMonth
                .plus({ months: 1 })
                .toJSDate()
            }
          },

          _sum: {
            baseAmount: true
          }
        });

      const monthIncome =
        monthTotals.find(
          item => item.type === "INCOME"
        )?._sum.baseAmount ??
        new Prisma.Decimal(0);

      const monthExpenses =
        monthTotals.find(
          item => item.type === "EXPENSE"
        )?._sum.baseAmount ??
        new Prisma.Decimal(0);

      return {
        month: currentMonth.toFormat("yyyy-MM"),

        label: currentMonth
          .setLocale("en")
          .toFormat("MMM yy"),

        income: monthIncome.toString(),

        expenses: monthExpenses.toString(),

        balance: monthIncome
          .minus(monthExpenses)
          .toString()
      };
    })
  );

  return {
    year: selectedMonth.year,
    month: selectedMonth.month,

    currency: user.baseCurrency,
    timezone,

    totalIncome: income.toString(),
    totalExpenses: expenses.toString(),
    balance: balance.toString(),

    savingsRate,
    transactionCount,

    categoryBreakdown,
    monthlyTrend
  };
}