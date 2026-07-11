/**
 * Lifecycle status of a payment in provider-agnostic terms.
 */
export type PaymentStatus =
  | 'requires_payment_method'
  | 'requires_customer_action'
  | 'requires_capture'
  | 'pending'
  | 'succeeded'
  | 'cancelled'
  | 'failed'
  | 'unknown';

/**
 * Normalized payment resource shared across providers.
 */
export interface Payment {
  id: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  merchantOrderId?: string;
  customerId?: string;
  capturedAmount?: number;
  clientSecret?: string;
  descriptor?: string;
  metadata?: Record<string, string>;
  createdAt?: string;
  updatedAt?: string;
  provider: string;
  raw?: unknown;
}

/**
 * Input for creating a payment.
 */
export interface CreatePaymentInput {
  amount: number;
  currency: string;
  merchantOrderId?: string;
  customerId?: string;
  descriptor?: string;
  returnUrl?: string;
  metadata?: Record<string, string>;
  /**
   * Provider-specific payment method payload.
   * Prefer provider packages for strongly typed sources.
   */
  paymentMethod?: Record<string, unknown>;
}

/**
 * Input for confirming a payment.
 */
export interface ConfirmPaymentInput {
  returnUrl?: string;
  paymentMethod?: Record<string, unknown>;
  metadata?: Record<string, string>;
}

/**
 * Input for capturing an authorized payment.
 */
export interface CapturePaymentInput {
  amount?: number;
}

/**
 * Input for cancelling a payment.
 */
export interface CancelPaymentInput {
  reason?: string;
}

/**
 * Query parameters for listing payments.
 */
export interface ListPaymentsQuery {
  fromCreatedAt?: string;
  toCreatedAt?: string;
  status?: PaymentStatus;
  merchantOrderId?: string;
  pageSize?: number;
  pageNum?: number;
  cursor?: string;
}
