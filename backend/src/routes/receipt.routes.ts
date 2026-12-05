import { Router } from "express";

import {
  uploadReceipt
} from "../controllers/receipt.controller";

import {
  authenticate
} from "../middleware/auth.middleware";

import {
  receiptUpload
} from "../middleware/upload.middleware";

import {
  uploadLimiter
} from "../middleware/rate-limit.middleware";

import {
  asyncHandler
} from "../utils/async-handler";

const router = Router();

router.use(authenticate);

router.post(
  "/parse",
  uploadLimiter,
  receiptUpload.single("file"),
  asyncHandler(uploadReceipt)
);

export default router;