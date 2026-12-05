import type {
  Request,
  Response,
  NextFunction
} from "express";

type AsyncController = (
  req: Request,
  res: Response,
  next: NextFunction
) => Promise<void>;

export function asyncHandler(
  handler: AsyncController
) {
  return (
    req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    Promise.resolve(
      handler(req, res, next)
    ).catch(next);
  };
}