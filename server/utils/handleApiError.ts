import { createError } from 'h3';

interface ApiError {
  status: number;
  data?: unknown;
  message?: string;
}

export function handleApiError(error: ApiError, context: string): never {
  console.error(`${context} API error:`, error);

  // Map common HTTP status codes to appropriate error messages
  const statusMessages: Record<number, string> = {
    400: 'Bad Request',
    401: 'Unauthorized',
    403: 'Forbidden',
    404: 'Not Found',
    409: 'Conflict',
    422: 'Unprocessable Entity',
    429: 'Too Many Requests',
    500: 'Internal Server Error',
    502: 'Bad Gateway',
    503: 'Service Unavailable',
    504: 'Gateway Timeout',
  };

  // Prioritize the detailed message from the API response
  const statusMessage = error.message
    || statusMessages[error.status]
    || `${context} error`;

  throw createError({
    statusCode: error.status,
    statusMessage,
    data: error.data,
  });
}
