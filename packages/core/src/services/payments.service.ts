import { Inject, Injectable } from '@nestjs/common';
import {
  PAYPRO_PROVIDER,
  type CancelPaymentInput,
  type CapturePaymentInput,
  type ConfirmPaymentInput,
  type CreatePaymentInput,
  type ListPaymentsQuery,
  type Paginated,
  type Payment,
  type PaymentProvider,
  type RequestOptions,
} from '@paypro/common';
import { PayProExceptionMapper } from '../errors/paypro-exception.mapper';
import { PayProLoggerService } from '../logging/paypro-logger.service';

/**
 * Facade service for payment operations against the active provider.
 */
@Injectable()
export class PaymentsService {
  constructor(
    @Inject(PAYPRO_PROVIDER) private readonly provider: PaymentProvider,
    private readonly exceptions: PayProExceptionMapper,
    private readonly logger: PayProLoggerService,
  ) {}

  /**
   * Creates a payment using the configured provider.
   *
   * @param input - Payment creation payload
   * @param opts - Optional request options including idempotency key
   * @returns Normalized payment
   *
   * @example
   * ```ts
   * await payments.create({ amount: 10.99, currency: 'USD' });
   * ```
   */
  async create(input: CreatePaymentInput, opts?: RequestOptions): Promise<Payment> {
    this.logger.log('Creating payment', { amount: input.amount, currency: input.currency });
    try {
      return await this.provider.payments.create(input, opts);
    } catch (error) {
      throw this.exceptions.toHttpException(error);
    }
  }

  /**
   * Retrieves a payment by id.
   */
  async retrieve(id: string, opts?: RequestOptions): Promise<Payment> {
    try {
      return await this.provider.payments.retrieve(id, opts);
    } catch (error) {
      throw this.exceptions.toHttpException(error);
    }
  }

  /**
   * Confirms a payment.
   */
  async confirm(
    id: string,
    input?: ConfirmPaymentInput,
    opts?: RequestOptions,
  ): Promise<Payment> {
    try {
      return await this.provider.payments.confirm(id, input, opts);
    } catch (error) {
      throw this.exceptions.toHttpException(error);
    }
  }

  /**
   * Captures an authorized payment.
   */
  async capture(
    id: string,
    input?: CapturePaymentInput,
    opts?: RequestOptions,
  ): Promise<Payment> {
    try {
      return await this.provider.payments.capture(id, input, opts);
    } catch (error) {
      throw this.exceptions.toHttpException(error);
    }
  }

  /**
   * Cancels a payment.
   */
  async cancel(id: string, input?: CancelPaymentInput, opts?: RequestOptions): Promise<Payment> {
    try {
      return await this.provider.payments.cancel(id, input, opts);
    } catch (error) {
      throw this.exceptions.toHttpException(error);
    }
  }

  /**
   * Lists payments.
   */
  async list(
    query?: ListPaymentsQuery,
    opts?: RequestOptions,
  ): Promise<Paginated<Payment>> {
    try {
      return await this.provider.payments.list(query, opts);
    } catch (error) {
      throw this.exceptions.toHttpException(error);
    }
  }
}
