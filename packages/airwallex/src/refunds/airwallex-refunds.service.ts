import { Inject, Injectable } from '@nestjs/common';
import {
  resolveIdempotencyKey,
  type CreateRefundInput,
  type ListRefundsQuery,
  type Paginated,
  type Refund,
  type RefundPort,
  type RequestOptions,
} from '@sharky095/paypro-common';
import { AIRWALLEX_CLIENT } from '../airwallex-options';
import type { AirwallexRequestOptions, AirwallexSdkClient } from '../client/airwallex-sdk.types';
import { AirwallexErrorMapper } from '../errors/airwallex-error.mapper';
import { mapAirwallexPaginated, mapAirwallexRefund } from '../mappers/airwallex.mappers';

/**
 * Airwallex implementation of the RefundPort.
 */
@Injectable()
export class AirwallexRefundsService implements RefundPort {
  constructor(
    @Inject(AIRWALLEX_CLIENT)
    private readonly client: AirwallexSdkClient,
  ) {}

  async create(input: CreateRefundInput, opts?: RequestOptions): Promise<Refund> {
    return this.execute(opts, async (requestOptions, requestId) => {
      const raw = await this.client.paymentAcceptance.refunds.create(
        {
          request_id: requestId,
          payment_intent_id: input.paymentId,
          amount: input.amount,
          reason: input.reason,
          metadata: input.metadata,
        },
        requestOptions,
      );
      return mapAirwallexRefund(raw);
    });
  }

  async retrieve(id: string, opts?: RequestOptions): Promise<Refund> {
    return this.execute(opts, async (requestOptions) => {
      const raw = await this.client.paymentAcceptance.refunds.getById(id, requestOptions);
      return mapAirwallexRefund(raw);
    });
  }

  async list(query: ListRefundsQuery = {}, opts?: RequestOptions): Promise<Paginated<Refund>> {
    return this.execute(opts, async (requestOptions) => {
      const raw = await this.client.paymentAcceptance.refunds.getList(
        {
          payment_intent_id: query.paymentId,
          page_size: query.pageSize,
          page_num: query.pageNum,
          cursor: query.cursor,
        },
        requestOptions,
      );
      return mapAirwallexPaginated(raw, mapAirwallexRefund);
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
