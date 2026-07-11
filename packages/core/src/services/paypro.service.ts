import { Inject, Injectable } from '@nestjs/common';
import { PAYPRO_PROVIDER, type PaymentProvider } from '@sharky095/paypro-common';
import { CustomersService } from './customers.service';
import { PaymentsService } from './payments.service';
import { RefundsService } from './refunds.service';

/**
 * Primary facade exposing payments, customers, and refunds for the active provider.
 *
 * @example
 * ```ts
 * constructor(private readonly paypro: PayProService) {}
 * await this.paypro.payments.create({ amount: 10, currency: 'USD' });
 * ```
 */
@Injectable()
export class PayProService {
  constructor(
    @Inject(PAYPRO_PROVIDER) private readonly provider: PaymentProvider,
    readonly payments: PaymentsService,
    readonly customers: CustomersService,
    readonly refunds: RefundsService,
  ) {}

  /**
   * Returns the active provider name.
   */
  get providerName(): string {
    return this.provider.name;
  }
}
