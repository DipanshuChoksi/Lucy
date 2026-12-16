import { Response } from 'express';
import { HttpStatus } from '../constants/http-status';


export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  errors?: unknown;
}

/**
 * Send a standardized success response.
 *
 * @param res Express response object
 * @param data Response payload
 * @param message Optional message (e.g., "Logged out successfully")
 * @param statusCode HTTP status code (defaults to 200)
 */
export const sendSuccess = <T>(
  res: Response,
  data?: T,
  message?: string,
  statusCode = HttpStatus.OK
): Response => {
  const body: ApiResponse<T> = {
    success: true,
    ...(message ? { message } : {}),
    ...(data !== undefined ? { data } : {}),
  };

  return res.status(statusCode).json(body);
};

/**
 * Send a standardized error response.
 *
 * @param res Express response object
 * @param error Error message
 * @param statusCode HTTP status code (defaults to 500)
 * @param errors Optional validation or detail errors
 */
export const sendError = (
  res: Response,
  error = 'Internal server error',
  statusCode = HttpStatus.INTERNAL_SERVER_ERROR,
  errors?: unknown
): Response => {
  const body: ApiResponse = {
    success: false,
    error,
    ...(errors !== undefined ? { errors } : {}),
  };

  return res.status(statusCode).json(body);
};
