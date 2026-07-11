import {
  type CancelPaymentInput,
  type CapturePaymentInput,
  type ConfirmPaymentInput,
  type CreateCustomerInput,
  type CreatePaymentInput,
  type CreateRefundInput,
  type Customer,
  type CustomerPort,
  type ListCustomersQuery,
  type ListPaymentsQuery,
  type ListRefundsQuery,
  type Paginated,
  type Payment,
  type PaymentPort,
  type PaymentProvider,
  type Refund,
  type RefundPort,
  type RequestOptions,
  type UpdateCustomerInput,
} from '@sharky095/paypro-common';

/**
 * In-memory PaymentProvider for unit tests.
 */
export class MockPaymentProvider implements PaymentProvider {
  readonly name = 'mock';

  private paymentsStore = new Map<string, Payment>();
  private customersStore = new Map<string, Customer>();
  private refundsStore = new Map<string, Refund>();
  private sequence = 0;

  readonly payments: PaymentPort = {
    create: async (input: CreatePaymentInput, _opts?: RequestOptions): Promise<Payment> => {
      const payment: Payment = {
        id: `pay_${++this.sequence}`,
        amount: input.amount,
        currency: input.currency,
        status: 'requires_payment_method',
        merchantOrderId: input.merchantOrderId,
        customerId: input.customerId,
        descriptor: input.descriptor,
        metadata: input.metadata,
        provider: this.name,
      };
      this.paymentsStore.set(payment.id, payment);
      return payment;
    },
    retrieve: async (id: string): Promise<Payment> => {
      const payment = this.paymentsStore.get(id);
      if (!payment) {
        throw new Error(`Payment ${id} not found`);
      }
      return payment;
    },
    confirm: async (id: string, _input?: ConfirmPaymentInput): Promise<Payment> => {
      return this.updatePayment(id, { status: 'succeeded' });
    },
    capture: async (id: string, input?: CapturePaymentInput): Promise<Payment> => {
      const existing = await this.payments.retrieve(id);
      return this.updatePayment(id, {
        status: 'succeeded',
        capturedAmount: input?.amount ?? existing.amount,
      });
    },
    cancel: async (id: string, _input?: CancelPaymentInput): Promise<Payment> => {
      return this.updatePayment(id, { status: 'cancelled' });
    },
    list: async (_query?: ListPaymentsQuery): Promise<Paginated<Payment>> => ({
      items: [...this.paymentsStore.values()],
      hasMore: false,
    }),
  };

  readonly customers: CustomerPort = {
    create: async (input: CreateCustomerInput): Promise<Customer> => {
      const customer: Customer = {
        id: `cus_${++this.sequence}`,
        merchantCustomerId: input.merchantCustomerId,
        email: input.email,
        phoneNumber: input.phoneNumber,
        firstName: input.firstName,
        lastName: input.lastName,
        metadata: input.metadata,
        provider: this.name,
      };
      this.customersStore.set(customer.id, customer);
      return customer;
    },
    retrieve: async (id: string): Promise<Customer> => {
      const customer = this.customersStore.get(id);
      if (!customer) {
        throw new Error(`Customer ${id} not found`);
      }
      return customer;
    },
    update: async (id: string, input: UpdateCustomerInput): Promise<Customer> => {
      const existing = await this.customers.retrieve(id);
      const updated = { ...existing, ...input };
      this.customersStore.set(id, updated);
      return updated;
    },
    list: async (_query?: ListCustomersQuery): Promise<Paginated<Customer>> => ({
      items: [...this.customersStore.values()],
      hasMore: false,
    }),
  };

  readonly refunds: RefundPort = {
    create: async (input: CreateRefundInput): Promise<Refund> => {
      const payment = await this.payments.retrieve(input.paymentId);
      const refund: Refund = {
        id: `ref_${++this.sequence}`,
        paymentId: input.paymentId,
        amount: input.amount ?? payment.amount,
        currency: payment.currency,
        status: 'succeeded',
        reason: input.reason,
        metadata: input.metadata,
        provider: this.name,
      };
      this.refundsStore.set(refund.id, refund);
      return refund;
    },
    retrieve: async (id: string): Promise<Refund> => {
      const refund = this.refundsStore.get(id);
      if (!refund) {
        throw new Error(`Refund ${id} not found`);
      }
      return refund;
    },
    list: async (_query?: ListRefundsQuery): Promise<Paginated<Refund>> => ({
      items: [...this.refundsStore.values()],
      hasMore: false,
    }),
  };

  /**
   * Clears all in-memory stores.
   */
  reset(): void {
    this.paymentsStore.clear();
    this.customersStore.clear();
    this.refundsStore.clear();
    this.sequence = 0;
  }

  private updatePayment(id: string, patch: Partial<Payment>): Payment {
    const existing = this.paymentsStore.get(id);
    if (!existing) {
      throw new Error(`Payment ${id} not found`);
    }
    const updated = { ...existing, ...patch };
    this.paymentsStore.set(id, updated);
    return updated;
  }
}
