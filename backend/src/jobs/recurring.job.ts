import cron from "node-cron";

import { prisma } from "../config/prisma";

import {
  realizeRecurringRule
} from "../services/recurring.service";

const BATCH_SIZE = 100;

let isRunning = false;
let scheduledJob: Promise<void> | undefined;

export async function waitForRecurringJob() {
  await scheduledJob;
}
export async function runRecurringJob(): Promise<void> {

  if (isRunning) {
    console.log(
      "[Recurring Job] Already running. Skipping."
    );
    return;
  }

  isRunning = true;

  const now = new Date();

  let processed = 0;
  let generated = 0;
  let failed = 0;

  let cursor: string | undefined;

  console.log(
    `[Recurring Job] Started at ${now.toISOString()}`
  );

  try {

    while (true) {

      const rules = await prisma.recurringRule.findMany({
        where: {
          status: "ACTIVE",
          nextRunAt: {
            lte: now
          }
        },

        select: {
          id: true
        },

        orderBy: {
          id: "asc"
        },

        take: BATCH_SIZE,

        ...(cursor
          ? {
              cursor: {
                id: cursor
              },
              skip: 1
            }
          : {})
      });

      if (rules.length === 0) {
        break;
      }

      for (const rule of rules) {

        processed++;

        try {

          const count =
            await realizeRecurringRule(
              rule.id,
              now
            );

          generated += count;

        } catch (error) {

          failed++;

          console.error(
            `[Recurring Job] Rule ${rule.id} failed:`,
            error instanceof Error
              ? error.message
              : "Unknown error"
          );
        }
      }

      cursor = rules[rules.length - 1].id;

      if (rules.length < BATCH_SIZE) {
        break;
      }
    }

    console.log(
      "[Recurring Job] Completed",
      {
        processed,
        generated,
        failed
      }
    );

  } catch (error) {

    console.error(
      "[Recurring Job] Execution failed:",
      error instanceof Error
        ? error.message
        : "Unknown error"
    );

  } finally {

    isRunning = false;

  }
}

export function startRecurringScheduler() {

  const task = cron.schedule(
    "0 0 * * *",

   async () => {
  scheduledJob = runRecurringJob();

  try {
    await scheduledJob;
  } finally {
    scheduledJob = undefined;
  }
},

    {
      timezone: "UTC",
      noOverlap: true
    }
  );

  console.log(
    "[Recurring Scheduler] Scheduled daily at 00:00 UTC"
  );

  return task;
}