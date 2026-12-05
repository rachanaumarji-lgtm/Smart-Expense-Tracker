import type {
  Request,
  Response,
  NextFunction
} from "express";

import { env } from "../config/env";

export function requireHttps(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (
    env.NODE_ENV === "production" &&
    !req.secure
  ) {
    res.status(403).json({
      success: false,
      message: "HTTPS is required"
    });

    return;
  }

  next();
}