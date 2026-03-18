export class AppError extends Error {
  constructor(
    message: string,
    public readonly code?: string,
    public readonly retryable = true,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class SpotifyError extends AppError {
  constructor(message: string, code?: string) {
    super(message, code, true);
    this.name = 'SpotifyError';
  }
}

export class NetworkError extends AppError {
  constructor(message = 'Network request failed. Check your connection.') {
    super(message, 'NETWORK_ERROR', true);
    this.name = 'NetworkError';
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Item not found.') {
    super(message, 'NOT_FOUND', false);
    this.name = 'NotFoundError';
  }
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof AppError) return error.message;
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  return 'An unexpected error occurred.';
}

export function isRetryable(error: unknown): boolean {
  if (error instanceof AppError) return error.retryable;
  return true;
}
