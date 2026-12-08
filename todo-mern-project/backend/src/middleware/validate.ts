// backend/src/middleware/validate.ts
// Class 9 — the single place we turn validation failures into a 400 response.
import type { Request, Response, NextFunction } from "express";
import { validationResult, type ValidationError } from "express-validator";

/**
 * Runs after a validator chain.
 *
 * If express-validator recorded any problems, stop here and answer 400 with
 * a tidy list. If it found none, hand over to the controller.
 *
 * Every error in this project uses the same envelope:
 *   { "message": "...", "errors": [{ "field": "...", "message": "..." }] }
 */
export const validateResult = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    const errors = result.array().map((err: ValidationError) => ({
      // "field" errors carry the parameter name; other kinds do not.
      field: err.type === "field" ? err.path : "unknown",
      message: err.msg as string,
    }));

    res.status(400).json({ message: "Validation failed", errors });
    return;
  }

  next();
};