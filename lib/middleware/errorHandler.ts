// Error Handling Middleware
import { NextResponse } from 'next/server';
import { ApiResponseHandler } from '@/lib/utils/response';

export class AppError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode: number = 500, isOperational: boolean = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    Error.captureStackTrace(this, this.constructor);
  }
}

export function handleError(error: any): NextResponse {
  console.error('Error:', error);

  if (error instanceof AppError) {
    return ApiResponseHandler.error(error.message, error.statusCode);
  }

  if (error.code === '23505') {
    return ApiResponseHandler.error('Duplicate entry', 409);
  }

  if (error.code === '23503') {
    return ApiResponseHandler.error('Referenced resource not found', 404);
  }

  return ApiResponseHandler.serverError(
    process.env.NODE_ENV === 'production' 
      ? 'Internal server error' 
      : error.message
  );
}

export async function withErrorHandler<T>(
  handler: () => Promise<T>
): Promise<T | NextResponse> {
  try {
    return await handler();
  } catch (error) {
    return handleError(error);
  }
}

export default { AppError, handleError, withErrorHandler };
