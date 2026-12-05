import { Router } from "express";
import { Prisma } from "@prisma/client";

import { prisma } from "../config/prisma";
import { authenticate } from "../middleware/auth.middleware";
import { asyncHandler } from "../utils/async-handler";
import { HttpError } from "../utils/http-error";
import { getMonthlySummary } from "../services/dashboard.service";

import { monthlySummarySchema } from "../validators/dashboard.validator";

const router = Router();

router.use(authenticate);

router.get(
  "/summary",

  asyncHandler(async (req, res) => {
    const userId = req.userId!;

    const user = await prisma.user.findUnique({
      where: { id: userId },

      select: {
        baseCurrency: true
      }
    });

    if (!user) {
      throw new HttpError(401, "User not found");
    }

    const totals = await prisma.transaction.groupBy({
      by: ["type"],

      where: {
        userId,
        baseCurrency: user.baseCurrency
      },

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

    const balance = income.minus(expenses);

    const transactionCount = totals.reduce(
      (sum, item) => sum + item._count._all,
      0
    );

    res.json({
      success: true,

      data: {
        totalIncome: income.toString(),
        totalExpenses: expenses.toString(),
        balance: balance.toString(),
        currency: user.baseCurrency,
        transactionCount
      }
    });
  })
);
router.get(
  "/monthly",

  asyncHandler(async (req, res) => {
    const { year, month } =
      monthlySummarySchema.parse(req.query);

    const summary = await getMonthlySummary(
      req.userId!,
      year,
      month
    );

    res.json({
      success: true,
      data: summary
    });
  })
);
export default router;