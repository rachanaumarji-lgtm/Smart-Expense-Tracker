import multer from "multer";
import path from "node:path";

import { HttpError } from "../utils/http-error";

export const csvUpload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 2 * 1024 * 1024,
    files: 1,
    fields: 0,
    parts: 2
  },

  fileFilter(_req, file, callback) {
    const extension = path.extname(
      file.originalname
    ).toLowerCase();

    if (extension !== ".csv") {
      callback(
        new HttpError(400, "Only CSV files are allowed")
      );

      return;
    }

    callback(null, true);
  }
});

const allowedReceiptTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp"
]);

export const receiptUpload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
    fields: 0,
    parts: 2
  },

  fileFilter(_req, file, callback) {
    if (!allowedReceiptTypes.has(file.mimetype)) {
      callback(
        new HttpError(
          400,
          "Only JPEG, PNG and WebP images are allowed"
        )
      );

      return;
    }

    callback(null, true);
  }
});