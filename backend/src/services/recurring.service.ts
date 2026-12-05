import { Prisma } from "@prisma/client";

import { prisma } from "../config/prisma";

import { convertCurrency } from "./exchange-rate.service";

import { calculateNextRun } from "../utils/recurrence";

const MAX_CATCH_UP = 100;

export async function realizeRecurringRule(
  ruleId: string,
  now: Date = new Date()
): Promise<number> {

  let generated = 0;

  for (
    let occurrence = 0;
    occurrence < MAX_CATCH_UP;
    occurrence++
  ) {

    const rule = await prisma.recurringRule.findUnique({
      where: {
        id: ruleId
      },
      include: {
        user: true,
        category: true
      }
    });

    if (
      !rule ||
      rule.status !== "ACTIVE" ||
      rule.nextRunAt > now
    ) {
      break;
    }

    const scheduledFor = rule.nextRunAt;

    if (
      rule.endDate &&
      scheduledFor > rule.endDate
    ) {

      await prisma.recurringRule.updateMany({
        where: {
          id: rule.id,
          status: "ACTIVE",
          updatedAt: rule.updatedAt,
          nextRunAt: scheduledFor
        },
        data: {
          status: "COMPLETED"
        }
      });

      break;
    }

    if (
      rule.category.userId !== rule.userId ||
      rule.category.type !== rule.type ||
      rule.category.isArchived
    ) {
      throw new Error(
        "Invalid category for recurring rule"
      );
    }

    if (rule.amount.lte(0)) {
      throw new Error(
        "Recurring amount must be positive"
      );
    }

    const conversion = await convertCurrency(
      rule.amount.toString(),
      rule.currency,
      rule.user.baseCurrency,
      scheduledFor
    );

    const nextRunAt = calculateNextRun(
      scheduledFor,
      rule.startDate,
      rule.frequency,
      rule.interval,
      rule.user.timezone
    );

    const nextStatus =
      rule.endDate && nextRunAt > rule.endDate
        ? "COMPLETED"
        : "ACTIVE";

    try {

      const created = await prisma.$transaction(
        async tx => {

          const claimed =
            await tx.recurringRule.updateMany({
              where: {
                id: rule.id,
                status: "ACTIVE",
                nextRunAt: scheduledFor,
                updatedAt: rule.updatedAt
              },
              data: {
                lastRunAt: scheduledFor,
                nextRunAt,
                status: nextStatus
              }
            });

          if (claimed.count !== 1) {
            return false;
          }

          const category =
            await tx.category.findFirst({
              where: {
                id: rule.categoryId,
                userId: rule.userId,
                type: rule.type,
                isArchived: false
              }
            });

          if (!category) {
            throw new Error(
              "Recurring category is unavailable"
            );
          }

          await tx.transaction.create({
            data: {
              userId: rule.userId,
              categoryId: rule.categoryId,
              type: rule.type,

              amount: rule.amount,
              currency: rule.currency,

              description:
                rule.description ||
                "Recurring transaction",

              date: scheduledFor,

              recurringRuleId: rule.id,
              scheduledFor,

              ...conversion
            }
          });

          return true;
        },
        {
          isolationLevel:
            Prisma.TransactionIsolationLevel.Serializable
        }
      );

      if (!created) {
        break;
      }

      generated++;

    } catch (error) {

      if (
        error instanceof
          Prisma.PrismaClientKnownRequestError &&
        error.code === "P2034"
      ) {
        break;
      }

      throw error;
    }
  }

  return generated;
}