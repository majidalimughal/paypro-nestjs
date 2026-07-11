import { randomUUID } from 'node:crypto';
import type { RequestOptions } from '../types/request';

/**
 * Returns the provided idempotency key or generates a new UUID.
 *
 * @param opts - Optional request options that may already include a key
 * @returns A non-empty idempotency key
 *
 * @example
 * ```ts
 * const key = resolveIdempotencyKey({ idempotencyKey: 'order-123' });
 * ```
 */
export function resolveIdempotencyKey(opts?: RequestOptions): string {
  if (opts?.idempotencyKey && opts.idempotencyKey.trim().length > 0) {
    return opts.idempotencyKey.trim();
  }
  return randomUUID();
}
