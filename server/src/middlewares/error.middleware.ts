import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../errors/app-error';
import { sendError } from '../utils/response.util';
import { HttpStatus } from '../constants/http-status';
import { logger } from '../lib/logger';


export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): Response {
  if (err instanceof AppError) {
    return sendError(res, err.message, err.statusCode);
  }

  if (err instanceof ZodError) {
    const formatted = err.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    }));
    return sendError(res, 'Validation failed', HttpStatus.BAD_REQUEST, formatted);
  }

  logger.error({ err }, 'Unhandled error');
  const message =
    err instanceof Error ? err.message : 'Internal server error';
  return sendError(res, message, HttpStatus.INTERNAL_SERVER_ERROR);
}
