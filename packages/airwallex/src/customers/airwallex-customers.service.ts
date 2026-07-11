import { Inject, Injectable } from '@nestjs/common';
import {
  resolveIdempotencyKey,
  type CreateCustomerInput,
  type Customer,
  type CustomerPort,
  type ListCustomersQuery,
  type Paginated,
  type RequestOptions,
  type UpdateCustomerInput,
} from '@paypro/common';
import { AIRWALLEX_CLIENT } from '../airwallex-options';
import type { AirwallexRequestOptions, AirwallexSdkClient } from '../client/airwallex-sdk.types';
import { AirwallexErrorMapper } from '../errors/airwallex-error.mapper';
import { mapAirwallexCustomer, mapAirwallexPaginated } from '../mappers/airwallex.mappers';

/**
 * Airwallex implementation of the CustomerPort.
 */
@Injectable()
export class AirwallexCustomersService implements CustomerPort {
  constructor(
    @Inject(AIRWALLEX_CLIENT)
    private readonly client: AirwallexSdkClient,
  ) {}

  async create(input: CreateCustomerInput, opts?: RequestOptions): Promise<Customer> {
    return this.execute(opts, async (requestOptions, requestId) => {
      const raw = await this.client.paymentAcceptance.customers.create(
        {
          request_id: requestId,
          merchant_customer_id: input.merchantCustomerId,
          email: input.email,
          phone_number: input.phoneNumber,
          first_name: input.firstName,
          last_name: input.lastName,
          metadata: input.metadata,
        },
        requestOptions,
      );
      return mapAirwallexCustomer(raw);
    });
  }

  async retrieve(id: string, opts?: RequestOptions): Promise<Customer> {
    return this.execute(opts, async (requestOptions) => {
      const raw = await this.client.paymentAcceptance.customers.getById(id, requestOptions);
      return mapAirwallexCustomer(raw);
    });
  }

  async update(
    id: string,
    input: UpdateCustomerInput,
    opts?: RequestOptions,
  ): Promise<Customer> {
    return this.execute(opts, async (requestOptions, requestId) => {
      const raw = await this.client.paymentAcceptance.customers.update(
        id,
        {
          request_id: requestId,
          email: input.email,
          phone_number: input.phoneNumber,
          first_name: input.firstName,
          last_name: input.lastName,
          metadata: input.metadata,
        },
        requestOptions,
      );
      return mapAirwallexCustomer(raw);
    });
  }

  async list(
    query: ListCustomersQuery = {},
    opts?: RequestOptions,
  ): Promise<Paginated<Customer>> {
    return this.execute(opts, async (requestOptions) => {
      const raw = await this.client.paymentAcceptance.customers.getList(
        {
          page_size: query.pageSize,
          page_num: query.pageNum,
          cursor: query.cursor,
          email: query.email,
          merchant_customer_id: query.merchantCustomerId,
        },
        requestOptions,
      );
      return mapAirwallexPaginated(raw, mapAirwallexCustomer);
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
