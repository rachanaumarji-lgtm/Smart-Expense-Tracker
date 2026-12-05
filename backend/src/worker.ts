import "dotenv/config";

import { prisma } from "./config/prisma";

import {
  runRecurringJob,
  startRecurringScheduler,
  waitForRecurringJob
} from "./jobs/recurring.job";

let scheduler:
  ReturnType<typeof startRecurringScheduler>
  | undefined;

let activeJob: Promise<void> | undefined;

let shuttingDown = false;

async function shutdown(signal: string) {

  if (shuttingDown) {
    return;
  }

  shuttingDown = true;

  console.log(
    `[Worker] Received ${signal}. Shutting down...`
  );

  try {

    if (scheduler) {
      await scheduler.stop();
    }

    if (activeJob) {
      await activeJob;
    }
await waitForRecurringJob();
    await prisma.$disconnect();

    console.log(
      "[Worker] Disconnected from PostgreSQL"
    );

    process.exit(0);

  } catch (error) {

    console.error(
      "[Worker] Shutdown failed:",
      error
    );

    process.exit(1);
  }
}

process.on("SIGINT", () => {
  void shutdown("SIGINT");
});

process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});

async function main() {

  await prisma.$connect();

  console.log(
    "[Worker] PostgreSQL connected successfully"
  );

  if (shuttingDown) {
    return;
  }

  console.log(
    "[Worker] Checking overdue recurring rules..."
  );

  activeJob = runRecurringJob();

  await activeJob;

  activeJob = undefined;

  if (shuttingDown) {
    return;
  }

  scheduler = startRecurringScheduler();

  console.log(
    "[Worker] Recurring transaction worker is running"
  );
}

main().catch(async error => {

  console.error(
    "[Worker] Startup failed:",
    error
  );

  await prisma.$disconnect();

  process.exit(1);
});