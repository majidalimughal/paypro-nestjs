import { DynamicModule, Module, Provider, Type } from '@nestjs/common';
import { PAYPRO_OPTIONS, PAYPRO_PROVIDER, type PaymentProvider } from '@paypro/common';
import { AirwallexModule, AirwallexPaymentProvider } from '@paypro/airwallex';
import type {
  PayProModuleAsyncOptions,
  PayProModuleOptions,
  PayProOptionsFactory,
} from './interfaces/paypro-module-options.interface';
import { PayProExceptionMapper } from './errors/paypro-exception.mapper';
import { PayProLoggerService } from './logging/paypro-logger.service';
import { PaymentsService } from './services/payments.service';
import { CustomersService } from './services/customers.service';
import { RefundsService } from './services/refunds.service';
import { PayProService } from './services/paypro.service';

const CORE_EXPORTS = [
  PayProService,
  PaymentsService,
  CustomersService,
  RefundsService,
  PAYPRO_PROVIDER,
  PAYPRO_OPTIONS,
  PayProExceptionMapper,
] as const;

/**
 * Root NestJS module for PayPro.
 *
 * @example
 * ```ts
 * PayProModule.forRoot({
 *   provider: 'airwallex',
 *   airwallex: { clientId: '...', apiKey: '...', env: 'demo' },
 * })
 * ```
 */
@Module({})
export class PayProModule {
  /**
   * Registers PayPro with static configuration.
   */
  static forRoot(options: PayProModuleOptions): DynamicModule {
    validateOptions(options);

    return {
      module: PayProModule,
      global: true,
      imports: createProviderImports(options),
      providers: [
        { provide: PAYPRO_OPTIONS, useValue: options },
        ...createCoreProviders(options),
      ],
      exports: [...CORE_EXPORTS],
    };
  }

  /**
   * Registers PayPro with async configuration.
   */
  static forRootAsync(options: PayProModuleAsyncOptions): DynamicModule {
    if (!options.useFactory && !options.useClass && !options.useExisting) {
      throw new Error('PayProModule.forRootAsync requires useFactory, useClass, or useExisting');
    }

    return {
      module: PayProModule,
      global: true,
      imports: [
        ...(options.imports ?? []),
        AirwallexModule.forRootAsync({
          imports: options.imports,
          inject: options.useFactory ? options.inject : [resolveAsyncFactoryToken(options)],
          useFactory: async (...args: unknown[]) => {
            const payproOptions = await resolveAsyncOptions(options, args);
            validateOptions(payproOptions);
            if (!payproOptions.airwallex) {
              throw new Error('PayPro airwallex options are required when provider is airwallex');
            }
            return payproOptions.airwallex;
          },
        }),
      ],
      providers: [
        ...createAsyncOptionsProviders(options),
        {
          provide: PAYPRO_PROVIDER,
          useExisting: AirwallexPaymentProvider,
        },
        PayProExceptionMapper,
        PayProLoggerService,
        PaymentsService,
        CustomersService,
        RefundsService,
        PayProService,
      ],
      exports: [...CORE_EXPORTS],
    };
  }

  /**
   * Registers an already-constructed PaymentProvider instance (tests and custom adapters).
   *
   * @param provider - Concrete PaymentProvider strategy
   * @returns A dynamic Nest module
   *
   * @example
   * ```ts
   * PayProModule.forTesting(new MockPaymentProvider())
   * ```
   */
  static forTesting(provider: PaymentProvider): DynamicModule {
    return {
      module: PayProModule,
      global: true,
      providers: [
        { provide: PAYPRO_PROVIDER, useValue: provider },
        { provide: PAYPRO_OPTIONS, useValue: { provider: provider.name } },
        PayProExceptionMapper,
        PayProLoggerService,
        PaymentsService,
        CustomersService,
        RefundsService,
        PayProService,
      ],
      exports: [...CORE_EXPORTS],
    };
  }
}

function createProviderImports(options: PayProModuleOptions): DynamicModule[] {
  if (options.provider === 'airwallex') {
    if (!options.airwallex) {
      throw new Error('PayPro airwallex options are required when provider is "airwallex"');
    }
    return [AirwallexModule.forRoot(options.airwallex)];
  }
  throw new Error(
    `Unsupported PayPro provider "${options.provider}". Install and register a provider package.`,
  );
}

function createCoreProviders(options: PayProModuleOptions): Provider[] {
  const providers: Provider[] = [
    PayProExceptionMapper,
    PayProLoggerService,
    PaymentsService,
    CustomersService,
    RefundsService,
    PayProService,
  ];

  if (options.provider === 'airwallex') {
    providers.push({
      provide: PAYPRO_PROVIDER,
      useExisting: AirwallexPaymentProvider,
    });
  }

  return providers;
}

function createAsyncOptionsProviders(options: PayProModuleAsyncOptions): Provider[] {
  if (options.useFactory) {
    return [
      {
        provide: PAYPRO_OPTIONS,
        useFactory: options.useFactory,
        inject: (options.inject ?? []) as never[],
      },
    ];
  }

  const useClass = options.useClass ?? options.useExisting;
  if (!useClass) {
    throw new Error('PayProModule.forRootAsync requires useFactory, useClass, or useExisting');
  }

  const providers: Provider[] = [
    {
      provide: PAYPRO_OPTIONS,
      useFactory: async (factory: PayProOptionsFactory) => factory.createPayProOptions(),
      inject: [useClass],
    },
  ];

  if (options.useClass) {
    providers.push({ provide: options.useClass, useClass: options.useClass });
  }

  return providers;
}

async function resolveAsyncOptions(
  options: PayProModuleAsyncOptions,
  args: unknown[],
): Promise<PayProModuleOptions> {
  if (options.useFactory) {
    return options.useFactory(...args);
  }
  const factory = args[0] as PayProOptionsFactory;
  return factory.createPayProOptions();
}

function resolveAsyncFactoryToken(options: PayProModuleAsyncOptions): Type<PayProOptionsFactory> {
  const token = options.useClass ?? options.useExisting;
  if (!token) {
    throw new Error('PayProModule.forRootAsync requires useFactory, useClass, or useExisting');
  }
  return token;
}

function validateOptions(options: PayProModuleOptions): void {
  if (!options?.provider) {
    throw new Error('PayProModule options.provider is required');
  }
  if (options.provider === 'airwallex' && !options.airwallex?.clientId) {
    throw new Error('PayPro airwallex.clientId is required');
  }
  if (options.provider === 'airwallex' && !options.airwallex?.apiKey) {
    throw new Error('PayPro airwallex.apiKey is required');
  }
}
