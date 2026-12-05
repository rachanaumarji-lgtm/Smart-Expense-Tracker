import { Router } from "express";

import {
  createCategory,
  getCategories,
  getCategory,
  updateCategory,
  deleteCategory
} from "../controllers/category.controller";

import {
  createCategorySchema,
  updateCategorySchema,
  categoryQuerySchema,
  categoryIdSchema
} from "../validators/category.validator";

import { authenticate } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";
import { asyncHandler } from "../utils/async-handler";

const router = Router();

router.use(authenticate);

router.post(
  "/",
  validate("body", createCategorySchema),
  asyncHandler(createCategory)
);

router.get(
  "/",
  validate("query", categoryQuerySchema),
  asyncHandler(getCategories)
);

router.get(
  "/:id",
  validate("params", categoryIdSchema),
  asyncHandler(getCategory)
);

router.patch(
  "/:id",
  validate("params", categoryIdSchema),
  validate("body", updateCategorySchema),
  asyncHandler(updateCategory)
);

router.delete(
  "/:id",
  validate("params", categoryIdSchema),
  asyncHandler(deleteCategory)
);

export default router;