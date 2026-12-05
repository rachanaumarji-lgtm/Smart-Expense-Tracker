import { Router } from "express";

import {
  register,
  login,
  getMe
} from "../controllers/auth.controller";

import {
  registerSchema,
  loginSchema
} from "../validators/auth.validator";

import {
  registerLimiter,
  loginLimiter
} from "../middleware/rate-limit.middleware";

import { authenticate } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";
import { asyncHandler } from "../utils/async-handler";

const router = Router();

router.post(
  "/register",
  registerLimiter,
  validate("body", registerSchema),
  asyncHandler(register)
);

router.post(
  "/login",
  loginLimiter,
  validate("body", loginSchema),
  asyncHandler(login)
);

router.get(
  "/me",
  authenticate,
  asyncHandler(getMe)
);

export default router;