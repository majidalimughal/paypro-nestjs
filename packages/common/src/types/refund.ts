/**
 * Lifecycle status of a refund in provider-agnostic terms.
 */
export type RefundStatus = 'pending' | 'succeeded' | 'failed' | 'cancelled' | 'unknown';

/**
 * Normalized refund resource shared across providers.
 */
export interface Refund {
  id: string;
  paymentId: string;
  amount: number;
  currency: string;
  status: RefundStatus;
  reason?: string;
  metadata?: Record<string, string>;
  createdAt?: string;
  updatedAt?: string;
  provider: string;
  raw?: unknown;
}

/**
 * Input for creating a refund.
 */
export interface CreateRefundInput {
  paymentId: string;
  amount?: number;
  reason?: string;
  metadata?: Record<string, string>;
}

/**
 * Query parameters for listing refunds.
 */
export interface ListRefundsQuery {
  paymentId?: string;
  pageSize?: number;
  pageNum?: number;
  cursor?: string;
}
