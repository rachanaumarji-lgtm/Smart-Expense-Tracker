import type {
  Request,
  Response,
  NextFunction
} from "express";

import { ZodError } from "zod";
import { Prisma } from "@prisma/client";
import multer from "multer";

import { HttpError } from "../utils/http-error";

export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  next: NextFunction
): void {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: "Validation failed",

      errors: error.issues.map(issue => ({
        field: issue.path.join("."),
        message: issue.message
      }))
    });

    return;
  }

  if (error instanceof HttpError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message
    });

    return;
  }

  if (error instanceof multer.MulterError) {
    res.status(
      error.code === "LIMIT_FILE_SIZE" ? 413 : 400
    ).json({
      success: false,
      message: "Invalid upload or upload limit exceeded"
    });

    return;
  }

  if (
    error instanceof
    Prisma.PrismaClientKnownRequestError
  ) {
    if (error.code === "P2002") {
      res.status(409).json({
        success: false,
        message: "Record already exists"
      });

      return;
    }

    if (error.code === "P2003") {
      res.status(409).json({
        success: false,
        message: "Related record conflict"
      });

      return;
    }

    if (error.code === "P2025") {
      res.status(404).json({
        success: false,
        message: "Record not found"
      });

      return;
    }

    if (error.code === "P2034") {
      res.status(409).json({
        success: false,
        message: "Concurrent update. Please try again."
      });

      return;
    }
  }

  if (typeof error === "object" && error !== null) {
    const parserError = error as {
      type?: string;
    };

    if (parserError.type === "entity.too.large") {
      res.status(413).json({
        success: false,
        message: "Request body too large"
      });

      return;
    }

    if (parserError.type === "entity.parse.failed") {
      res.status(400).json({
        success: false,
        message: "Invalid JSON"
      });

      return;
    }
  }

  console.error("Unhandled API error", {
    name: error instanceof Error
      ? error.name
      : "UnknownError"
  });

  res.status(500).json({
    success: false,
    message: "Internal server error"
  });
}