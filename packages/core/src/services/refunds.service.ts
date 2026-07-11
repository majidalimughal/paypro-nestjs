import { Inject, Injectable } from '@nestjs/common';
import {
  PAYPRO_PROVIDER,
  type CreateRefundInput,
  type ListRefundsQuery,
  type Paginated,
  type PaymentProvider,
  type Refund,
  type RequestOptions,
} from '@sharky095/paypro-common';
import { PayProExceptionMapper } from '../errors/paypro-exception.mapper';

/**
 * Facade service for refund operations against the active provider.
 */
@Injectable()
export class RefundsService {
  constructor(
    @Inject(PAYPRO_PROVIDER) private readonly provider: PaymentProvider,
    private readonly exceptions: PayProExceptionMapper,
  ) {}

  /**
   * Creates a refund.
   */
  async create(input: CreateRefundInput, opts?: RequestOptions): Promise<Refund> {
    try {
      return await this.provider.refunds.create(input, opts);
    } catch (error) {
      throw this.exceptions.toHttpException(error);
    }
  }

  /**
   * Retrieves a refund by id.
   */
  async retrieve(id: string, opts?: RequestOptions): Promise<Refund> {
    try {
      return await this.provider.refunds.retrieve(id, opts);
    } catch (error) {
      throw this.exceptions.toHttpException(error);
    }
  }

  /**
   * Lists refunds.
   */
  async list(query?: ListRefundsQuery, opts?: RequestOptions): Promise<Paginated<Refund>> {
    try {
      return await this.provider.refunds.list(query, opts);
    } catch (error) {
      throw this.exceptions.toHttpException(error);
    }
  }
}
