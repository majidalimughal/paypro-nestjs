import type {
  Customer,
  Paginated,
  Payment,
  PaymentStatus,
  Refund,
  RefundStatus,
} from '@sharky095/paypro-common';

const PROVIDER = 'airwallex';

/**
 * Maps an Airwallex payment intent payload to a domain Payment.
 */
export function mapAirwallexPayment(raw: unknown): Payment {
  const data = asRecord(raw);
  return {
    id: String(data.id ?? ''),
    amount: Number(data.amount ?? 0),
    currency: String(data.currency ?? ''),
    status: mapPaymentStatus(data.status),
    merchantOrderId: optionalString(data.merchant_order_id),
    customerId: optionalString(data.customer_id),
    capturedAmount: data.captured_amount === undefined ? undefined : Number(data.captured_amount),
    clientSecret: optionalString(data.client_secret),
    descriptor: optionalString(data.descriptor),
    metadata: asStringRecord(data.metadata),
    createdAt: optionalString(data.created_at),
    updatedAt: optionalString(data.updated_at),
    provider: PROVIDER,
    raw,
  };
}

/**
 * Maps an Airwallex customer payload to a domain Customer.
 */
export function mapAirwallexCustomer(raw: unknown): Customer {
  const data = asRecord(raw);
  return {
    id: String(data.id ?? ''),
    merchantCustomerId: optionalString(data.merchant_customer_id),
    email: optionalString(data.email),
    phoneNumber: optionalString(data.phone_number),
    firstName: optionalString(data.first_name),
    lastName: optionalString(data.last_name),
    metadata: asStringRecord(data.metadata),
    clientSecret: optionalString(data.client_secret),
    createdAt: optionalString(data.created_at),
    updatedAt: optionalString(data.updated_at),
    provider: PROVIDER,
    raw,
  };
}

/**
 * Maps an Airwallex refund payload to a domain Refund.
 */
export function mapAirwallexRefund(raw: unknown): Refund {
  const data = asRecord(raw);
  return {
    id: String(data.id ?? ''),
    paymentId: String(data.payment_intent_id ?? data.payment_id ?? ''),
    amount: Number(data.amount ?? 0),
    currency: String(data.currency ?? ''),
    status: mapRefundStatus(data.status),
    reason: optionalString(data.reason),
    metadata: asStringRecord(data.metadata),
    createdAt: optionalString(data.created_at),
    updatedAt: optionalString(data.updated_at),
    provider: PROVIDER,
    raw,
  };
}

/**
 * Maps an Airwallex list payload to a paginated domain response.
 */
export function mapAirwallexPaginated<T>(
  raw: unknown,
  mapItem: (item: unknown) => T,
): Paginated<T> {
  const data = asRecord(raw);
  const items = Array.isArray(data.items) ? data.items.map(mapItem) : [];
  return {
    items,
    hasMore: Boolean(data.has_more),
    nextCursor: optionalString(data.next_cursor),
    totalCount: data.total_count === undefined ? undefined : Number(data.total_count),
  };
}

function mapPaymentStatus(status: unknown): PaymentStatus {
  switch (String(status ?? '').toUpperCase()) {
    case 'REQUIRES_PAYMENT_METHOD':
      return 'requires_payment_method';
    case 'REQUIRES_CUSTOMER_ACTION':
      return 'requires_customer_action';
    case 'REQUIRES_CAPTURE':
      return 'requires_capture';
    case 'PENDING':
      return 'pending';
    case 'SUCCEEDED':
      return 'succeeded';
    case 'CANCELLED':
      return 'cancelled';
    case 'FAILED':
      return 'failed';
    default:
      return 'unknown';
  }
}

function mapRefundStatus(status: unknown): RefundStatus {
  switch (String(status ?? '').toUpperCase()) {
    case 'RECEIVED':
    case 'ACCEPTED':
    case 'PENDING':
      return 'pending';
    case 'SETTLED':
    case 'SUCCEEDED':
      return 'succeeded';
    case 'FAILED':
      return 'failed';
    case 'CANCELLED':
      return 'cancelled';
    default:
      return 'unknown';
  }
}

function asRecord(value: unknown): Record<string, unknown> {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
}

function optionalString(value: unknown): string | undefined {
  return value === undefined || value === null ? undefined : String(value);
}

function asStringRecord(value: unknown): Record<string, string> | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return undefined;
  }
  const result: Record<string, string> = {};
  for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
    if (nested !== undefined && nested !== null) {
      result[key] = String(nested);
    }
  }
  return result;
}
