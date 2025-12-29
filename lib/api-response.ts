import { NextResponse } from 'next/server';
import { ApiResponse } from '@/types';

export function successResponse<T>(data: T, status = 200): NextResponse {
  const response: ApiResponse<T> = {
    success: true,
    data,
  };
  return NextResponse.json(response, { status });
}

export function errorResponse(
  message: string,
  code: string = 'ERROR',
  status = 400,
  details?: unknown
): NextResponse {
  const response: ApiResponse = {
    success: false,
    error: {
      code,
      message,
      details,
    },
  };
  return NextResponse.json(response, { status });
}

export function unauthorizedResponse(message = 'Unauthorized'): NextResponse {
  return errorResponse(message, 'UNAUTHORIZED', 401);
}

export function forbiddenResponse(message = 'Forbidden'): NextResponse {
  return errorResponse(message, 'FORBIDDEN', 403);
}

export function notFoundResponse(message = 'Not found'): NextResponse {
  return errorResponse(message, 'NOT_FOUND', 404);
}

export function validationErrorResponse(message: string, details?: unknown): NextResponse {
  return errorResponse(message, 'VALIDATION_ERROR', 400, details);
}
