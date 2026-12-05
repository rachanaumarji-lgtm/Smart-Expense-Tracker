import type { Request, Response } from "express";

import { HttpError } from "../utils/http-error";

import {
  parseReceipt
} from "../services/receipt-ocr.service";

export async function uploadReceipt(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.file) {
    throw new HttpError(
      400,
      "Receipt image is required"
    );
  }

  const receipt = await parseReceipt(
    req.file.buffer,
    req.file.mimetype
  );

  res.status(200).json({
    success: true,

    message:
      "Mock receipt parsed. Review the data before saving.",

    data: receipt
  });
}