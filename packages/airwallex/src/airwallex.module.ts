import { DynamicModule, Module, Provider } from '@nestjs/common';
import { AIRWALLEX_CLIENT, AIRWALLEX_OPTIONS, type AirwallexModuleOptions } from './airwallex-options';
import { AirwallexClientFactory } from './client/airwallex-client.factory';
import { AirwallexPaymentProvider } from './airwallex-payment.provider';
import { AirwallexPaymentsService } from './payments/airwallex-payments.service';
import { AirwallexCustomersService } from './customers/airwallex-customers.service';
import { AirwallexRefundsService } from './refunds/airwallex-refunds.service';

/**
 * NestJS module that wires the Airwallex provider adapter.
 */
@Module({})
export class AirwallexModule {
  /**
   * Registers Airwallex with static options.
   *
   * @param options - Airwallex credentials and SDK settings
   * @returns A dynamic Nest module
   *
   * @example
   * ```ts
   * AirwallexModule.forRoot({
   *   clientId: process.env.AIRWALLEX_CLIENT_ID!,
   *   apiKey: process.env.AIRWALLEX_API_KEY!,
   *   env: 'demo',
   * })
   * ```
   */
  static forRoot(options: AirwallexModuleOptions): DynamicModule {
    return {
      module: AirwallexModule,
      providers: [
        { provide: AIRWALLEX_OPTIONS, useValue: options },
        ...createAirwallexProviders(),
      ],
      exports: [
        AirwallexPaymentProvider,
        AirwallexPaymentsService,
        AirwallexCustomersService,
        AirwallexRefundsService,
        AIRWALLEX_CLIENT,
      ],
    };
  }

  /**
   * Registers Airwallex with async options (e.g. ConfigService).
   */
  static forRootAsync(options: {
    imports?: DynamicModule['imports'];
    inject?: unknown[];
    useFactory: (
      ...args: unknown[]
    ) => AirwallexModuleOptions | Promise<AirwallexModuleOptions>;
  }): DynamicModule {
    const asyncOptions: Provider = {
      provide: AIRWALLEX_OPTIONS,
      useFactory: options.useFactory,
      inject: (options.inject ?? []) as never[],
    };

    return {
      module: AirwallexModule,
      imports: options.imports ?? [],
      providers: [asyncOptions, ...createAirwallexProviders()],
      exports: [
        AirwallexPaymentProvider,
        AirwallexPaymentsService,
        AirwallexCustomersService,
        AirwallexRefundsService,
        AIRWALLEX_CLIENT,
      ],
    };
  }
}

function createAirwallexProviders(): Provider[] {
  return [
    AirwallexClientFactory,
    {
      provide: AIRWALLEX_CLIENT,
      useFactory: (factory: AirwallexClientFactory) => factory.getClient(),
      inject: [AirwallexClientFactory],
    },
    AirwallexPaymentsService,
    AirwallexCustomersService,
    AirwallexRefundsService,
    AirwallexPaymentProvider,
  ];
}
