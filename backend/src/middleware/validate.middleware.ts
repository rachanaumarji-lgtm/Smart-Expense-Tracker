import type {
  Request,
  Response,
  NextFunction
} from "express";

import { z } from "zod";

type RequestSource = "body" | "query" | "params";

export function validate(
  source: RequestSource,
  schema: z.ZodType
) {
  return (
    req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",

        errors: result.error.issues.map(issue => ({
          field: issue.path.join("."),
          message: issue.message
        }))
      });

      return;
    }

    res.locals.validated ??= {};
    res.locals.validated[source] = result.data;

    next();
  };
}