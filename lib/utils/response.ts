// API Response Utilities
import { NextResponse } from 'next/server';
import { ApiResponse } from '@/lib/types';

export class ApiResponseHandler {
  static success<T>(data: T, message?: string, status: number = 200): NextResponse {
    const response: ApiResponse<T> = {
      success: true,
      data,
      message,
    };
    return NextResponse.json(response, { status });
  }

  static error(error: string, status: number = 400): NextResponse {
    const response: ApiResponse = {
      success: false,
      error,
    };
    return NextResponse.json(response, { status });
  }

  static created<T>(data: T, message?: string): NextResponse {
    return this.success(data, message, 201);
  }

  static notFound(message: string = 'Resource not found'): NextResponse {
    return this.error(message, 404);
  }

  static unauthorized(message: string = 'Unauthorized'): NextResponse {
    return this.error(message, 401);
  }

  static forbidden(message: string = 'Forbidden'): NextResponse {
    return this.error(message, 403);
  }

  static serverError(message: string = 'Internal server error'): NextResponse {
    return this.error(message, 500);
  }

  static badRequest(message: string = 'Bad request'): NextResponse {
    return this.error(message, 400);
  }
}

export default ApiResponseHandler;
