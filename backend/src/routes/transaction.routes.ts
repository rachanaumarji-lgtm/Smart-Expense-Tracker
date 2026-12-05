import { Router } from "express";

import {
  createTransaction,
  getTransactions,
  getTransaction,
  updateTransaction,
  deleteTransaction
} from "../controllers/transaction.controller";

import {
  createTransactionSchema,
  updateTransactionSchema,
  transactionQuerySchema,
  transactionIdSchema
} from "../validators/transaction.validator";

import { authenticate } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";
import { asyncHandler } from "../utils/async-handler";
import {
  importCsv,
  downloadTemplate
} from "../controllers/import.controller";

import {
  csvUpload
} from "../middleware/upload.middleware";

import {
  uploadLimiter
} from "../middleware/rate-limit.middleware";
const router = Router();

router.use(authenticate);
router.get(
  "/import/template",
  asyncHandler(downloadTemplate)
);

router.post(
  "/import",
  uploadLimiter,
  csvUpload.single("file"),
  asyncHandler(importCsv)
);
router.post(
  "/",
  validate("body", createTransactionSchema),
  asyncHandler(createTransaction)
);

router.get(
  "/",
  validate("query", transactionQuerySchema),
  asyncHandler(getTransactions)
);

router.get(
  "/:id",
  validate("params", transactionIdSchema),
  asyncHandler(getTransaction)
);

router.patch(
  "/:id",
  validate("params", transactionIdSchema),
  validate("body", updateTransactionSchema),
  asyncHandler(updateTransaction)
);

router.delete(
  "/:id",
  validate("params", transactionIdSchema),
  asyncHandler(deleteTransaction)
);

export default router;