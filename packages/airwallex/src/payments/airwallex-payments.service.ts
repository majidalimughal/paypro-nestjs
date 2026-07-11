import { Inject, Injectable } from '@nestjs/common';
import {
  resolveIdempotencyKey,
  type CancelPaymentInput,
  type CapturePaymentInput,
  type ConfirmPaymentInput,
  type CreatePaymentInput,
  type ListPaymentsQuery,
  type Paginated,
  type Payment,
  type PaymentPort,
  type RequestOptions,
} from '@paypro/common';
import { AIRWALLEX_CLIENT } from '../airwallex-options';
import type { AirwallexRequestOptions, AirwallexSdkClient } from '../client/airwallex-sdk.types';
import { AirwallexErrorMapper } from '../errors/airwallex-error.mapper';
import { mapAirwallexPaginated, mapAirwallexPayment } from '../mappers/airwallex.mappers';

/**
 * Airwallex implementation of the PaymentPort.
 */
@Injectable()
export class AirwallexPaymentsService implements PaymentPort {
  constructor(
    @Inject(AIRWALLEX_CLIENT)
    private readonly client: AirwallexSdkClient,
  ) {}

  /**
   * Creates a payment via Airwallex payment intents.
   */
  async create(input: CreatePaymentInput, opts?: RequestOptions): Promise<Payment> {
    return this.execute(opts, async (requestOptions, requestId) => {
      const body: Record<string, unknown> = {
        request_id: requestId,
        amount: input.amount,
        currency: input.currency,
        merchant_order_id: input.merchantOrderId,
        customer_id: input.customerId,
        descriptor: input.descriptor,
        return_url: input.returnUrl,
        metadata: input.metadata,
      };
      if (input.paymentMethod) {
        body.source = input.paymentMethod;
      }
      const raw = await this.client.paymentAcceptance.paymentIntents.create(body, requestOptions);
      return mapAirwallexPayment(raw);
    });
  }

  /**
   * Retrieves a payment by id.
   */
  async retrieve(id: string, opts?: RequestOptions): Promise<Payment> {
    return this.execute(opts, async (requestOptions) => {
      const raw = await this.client.paymentAcceptance.paymentIntents.getById(id, requestOptions);
      return mapAirwallexPayment(raw);
    });
  }

  /**
   * Confirms a payment.
   */
  async confirm(
    id: string,
    input: ConfirmPaymentInput = {},
    opts?: RequestOptions,
  ): Promise<Payment> {
    return this.execute(opts, async (requestOptions, requestId) => {
      const body: Record<string, unknown> = {
        request_id: requestId,
        return_url: input.returnUrl,
        metadata: input.metadata,
      };
      if (input.paymentMethod) {
        body.payment_method = input.paymentMethod;
      }
      const raw = await this.client.paymentAcceptance.paymentIntents.confirm(
        id,
        body,
        requestOptions,
      );
      return mapAirwallexPayment(raw);
    });
  }

  /**
   * Captures an authorized payment.
   */
  async capture(
    id: string,
    input: CapturePaymentInput = {},
    opts?: RequestOptions,
  ): Promise<Payment> {
    return this.execute(opts, async (requestOptions, requestId) => {
      const raw = await this.client.paymentAcceptance.paymentIntents.capture(
        id,
        {
          request_id: requestId,
          amount: input.amount,
        },
        requestOptions,
      );
      return mapAirwallexPayment(raw);
    });
  }

  /**
   * Cancels a payment.
   */
  async cancel(
    id: string,
    input: CancelPaymentInput = {},
    opts?: RequestOptions,
  ): Promise<Payment> {
    return this.execute(opts, async (requestOptions, requestId) => {
      const raw = await this.client.paymentAcceptance.paymentIntents.cancel(
        id,
        {
          request_id: requestId,
          cancellation_reason: input.reason,
        },
        requestOptions,
      );
      return mapAirwallexPayment(raw);
    });
  }

  /**
   * Lists payments.
   */
  async list(
    query: ListPaymentsQuery = {},
    opts?: RequestOptions,
  ): Promise<Paginated<Payment>> {
    return this.execute(opts, async (requestOptions) => {
      const raw = await this.client.paymentAcceptance.paymentIntents.getList(
        {
          from_created_at: query.fromCreatedAt,
          to_created_at: query.toCreatedAt,
          status: query.status?.toUpperCase(),
          merchant_order_id: query.merchantOrderId,
          page_size: query.pageSize,
          page_num: query.pageNum,
          cursor: query.cursor,
        },
        requestOptions,
      );
      return mapAirwallexPaginated(raw, mapAirwallexPayment);
    });
  }

  private async execute<T>(
    opts: RequestOptions | undefined,
    fn: (requestOptions: AirwallexRequestOptions, requestId: string) => Promise<T>,
  ): Promise<T> {
    const requestId = resolveIdempotencyKey(opts);
    const requestOptions: AirwallexRequestOptions = {
      headers: opts?.headers,
      timeout: opts?.timeoutMs,
    };
    try {
      return await fn(requestOptions, requestId);
    } catch (error) {
      throw AirwallexErrorMapper.toPayProException(error, opts?.correlationId);
    }
  }
}
