import express from "express";
import helmet from "helmet";

import { env } from "./config/env";

import authRoutes from "./routes/auth.routes";
import categoryRoutes from "./routes/category.routes";
import transactionRoutes from "./routes/transaction.routes";
import budgetRoutes from "./routes/budget.routes";
import receiptRoutes from "./routes/receipt.routes";
import dashboardRoutes from "./routes/dashboard.routes";
import { corsMiddleware } from "./middleware/cors.middleware";
import { requireHttps } from "./middleware/https.middleware";
import { apiLimiter } from "./middleware/rate-limit.middleware";
import { errorHandler } from "./middleware/error.middleware";

const app = express();

app.disable("x-powered-by");

app.set(
  "trust proxy",
  env.TRUST_PROXY_HOPS || false
);

app.use(helmet({
  strictTransportSecurity:
    env.NODE_ENV === "production"
      ? {
          maxAge: 31536000,
          includeSubDomains: false
        }
      : false
}));

app.use(requireHttps);
app.use(corsMiddleware);

app.use("/api", apiLimiter);

app.use(express.json({
  limit: "100kb"
}));

app.use("/api", (_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});

app.get(["/health", "/api/health"], (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Smart Expense Tracker API is running"
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/budgets", budgetRoutes);
app.use("/api/receipts", receiptRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "Endpoint not found"
  });
});

app.use(errorHandler);

export default app;
