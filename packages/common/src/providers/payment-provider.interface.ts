import type { RequestOptions, Paginated } from '../types/request';
import type {
  CancelPaymentInput,
  CapturePaymentInput,
  ConfirmPaymentInput,
  CreatePaymentInput,
  ListPaymentsQuery,
  Payment,
} from '../types/payment';
import type {
  CreateCustomerInput,
  Customer,
  ListCustomersQuery,
  UpdateCustomerInput,
} from '../types/customer';
import type { CreateRefundInput, ListRefundsQuery, Refund } from '../types/refund';
import type { PaymentProviderName } from '../constants/tokens';

/**
 * Port for payment operations.
 */
export interface PaymentPort {
  /**
   * Creates a new payment.
   */
  create(input: CreatePaymentInput, opts?: RequestOptions): Promise<Payment>;

  /**
   * Retrieves a payment by id.
   */
  retrieve(id: string, opts?: RequestOptions): Promise<Payment>;

  /**
   * Confirms a payment.
   */
  confirm(id: string, input?: ConfirmPaymentInput, opts?: RequestOptions): Promise<Payment>;

  /**
   * Captures an authorized payment.
   */
  capture(id: string, input?: CapturePaymentInput, opts?: RequestOptions): Promise<Payment>;

  /**
   * Cancels a payment.
   */
  cancel(id: string, input?: CancelPaymentInput, opts?: RequestOptions): Promise<Payment>;

  /**
   * Lists payments.
   */
  list(query?: ListPaymentsQuery, opts?: RequestOptions): Promise<Paginated<Payment>>;
}

/**
 * Port for customer operations.
 */
export interface CustomerPort {
  create(input: CreateCustomerInput, opts?: RequestOptions): Promise<Customer>;
  retrieve(id: string, opts?: RequestOptions): Promise<Customer>;
  update(id: string, input: UpdateCustomerInput, opts?: RequestOptions): Promise<Customer>;
  list(query?: ListCustomersQuery, opts?: RequestOptions): Promise<Paginated<Customer>>;
}

/**
 * Port for refund operations.
 */
export interface RefundPort {
  create(input: CreateRefundInput, opts?: RequestOptions): Promise<Refund>;
  retrieve(id: string, opts?: RequestOptions): Promise<Refund>;
  list(query?: ListRefundsQuery, opts?: RequestOptions): Promise<Paginated<Refund>>;
}

/**
 * Strategy contract implemented by each payment provider adapter.
 */
export interface PaymentProvider {
  readonly name: PaymentProviderName;
  readonly payments: PaymentPort;
  readonly customers: CustomerPort;
  readonly refunds: RefundPort;
}
