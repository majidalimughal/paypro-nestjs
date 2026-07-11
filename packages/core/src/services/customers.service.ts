import { Inject, Injectable } from '@nestjs/common';
import {
  PAYPRO_PROVIDER,
  type CreateCustomerInput,
  type Customer,
  type ListCustomersQuery,
  type Paginated,
  type PaymentProvider,
  type RequestOptions,
  type UpdateCustomerInput,
} from '@paypro/common';
import { PayProExceptionMapper } from '../errors/paypro-exception.mapper';

/**
 * Facade service for customer operations against the active provider.
 */
@Injectable()
export class CustomersService {
  constructor(
    @Inject(PAYPRO_PROVIDER) private readonly provider: PaymentProvider,
    private readonly exceptions: PayProExceptionMapper,
  ) {}

  /**
   * Creates a customer.
   */
  async create(input: CreateCustomerInput, opts?: RequestOptions): Promise<Customer> {
    try {
      return await this.provider.customers.create(input, opts);
    } catch (error) {
      throw this.exceptions.toHttpException(error);
    }
  }

  /**
   * Retrieves a customer by id.
   */
  async retrieve(id: string, opts?: RequestOptions): Promise<Customer> {
    try {
      return await this.provider.customers.retrieve(id, opts);
    } catch (error) {
      throw this.exceptions.toHttpException(error);
    }
  }

  /**
   * Updates a customer.
   */
  async update(
    id: string,
    input: UpdateCustomerInput,
    opts?: RequestOptions,
  ): Promise<Customer> {
    try {
      return await this.provider.customers.update(id, input, opts);
    } catch (error) {
      throw this.exceptions.toHttpException(error);
    }
  }

  /**
   * Lists customers.
   */
  async list(
    query?: ListCustomersQuery,
    opts?: RequestOptions,
  ): Promise<Paginated<Customer>> {
    try {
      return await this.provider.customers.list(query, opts);
    } catch (error) {
      throw this.exceptions.toHttpException(error);
    }
  }
}
