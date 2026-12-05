import { Router } from "express";

import {
  createBudget,
  getBudgets,
  getBudget,
  updateBudget,
  deleteBudget
} from "../controllers/budget.controller";

import {
  createBudgetSchema,
  updateBudgetSchema,
  budgetQuerySchema,
  budgetIdSchema
} from "../validators/budget.validator";

import { authenticate } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";
import { asyncHandler } from "../utils/async-handler";

const router = Router();

router.use(authenticate);

router.post(
  "/",
  validate("body", createBudgetSchema),
  asyncHandler(createBudget)
);

router.get(
  "/",
  validate("query", budgetQuerySchema),
  asyncHandler(getBudgets)
);

router.get(
  "/:id",
  validate("params", budgetIdSchema),
  asyncHandler(getBudget)
);

router.patch(
  "/:id",
  validate("params", budgetIdSchema),
  validate("body", updateBudgetSchema),
  asyncHandler(updateBudget)
);

router.delete(
  "/:id",
  validate("params", budgetIdSchema),
  asyncHandler(deleteBudget)
);

export default router;