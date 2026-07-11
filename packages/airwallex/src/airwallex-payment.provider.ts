import { Injectable } from '@nestjs/common';
import type { PaymentProvider } from '@sharky095/paypro-common';
import { AirwallexCustomersService } from './customers/airwallex-customers.service';
import { AirwallexPaymentsService } from './payments/airwallex-payments.service';
import { AirwallexRefundsService } from './refunds/airwallex-refunds.service';

/**
 * Aggregates Airwallex feature services into a PaymentProvider strategy.
 */
@Injectable()
export class AirwallexPaymentProvider implements PaymentProvider {
  readonly name = 'airwallex' as const;

  constructor(
    readonly payments: AirwallexPaymentsService,
    readonly customers: AirwallexCustomersService,
    readonly refunds: AirwallexRefundsService,
  ) {}
}
