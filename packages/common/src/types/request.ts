/**
 * Options attached to a single provider request.
 */
export interface RequestOptions {
  /**
   * Idempotency key forwarded to the provider.
   * When omitted, PayPro generates one automatically.
   */
  idempotencyKey?: string;

  /**
   * Optional correlation id for logging and tracing.
   */
  correlationId?: string;

  /**
   * Per-request timeout in milliseconds.
   */
  timeoutMs?: number;

  /**
   * Additional provider-specific headers.
   */
  headers?: Record<string, string>;
}

/**
 * Paginated list response.
 */
export interface Paginated<T> {
  items: T[];
  hasMore: boolean;
  nextCursor?: string;
  totalCount?: number;
}
