import app from "./app";
import { env } from "./config/env";
import { prisma } from "./config/prisma";

async function main() {
  await prisma.$connect();

  console.log("PostgreSQL connected successfully");

  const server = app.listen(env.PORT, () => {
    console.log(
      `Server running on port ${env.PORT}`
    );
  });

  let shuttingDown = false;

  function shutdown() {
    if (shuttingDown) return;

    shuttingDown = true;

    console.log("Shutting down server...");

    server.close(async () => {
      try {
        await prisma.$disconnect();
        process.exit(0);
      } catch {
        process.exit(1);
      }
    });

    setTimeout(() => {
      process.exit(1);
    }, 10000).unref();
  }

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch(async () => {
  console.error("Failed to start backend");

  await prisma.$disconnect();

  process.exit(1);
});