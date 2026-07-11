import type { PaymentProviderName, PayProLoggingOptions } from '@sharky095/paypro-common';
import type { AirwallexModuleOptions } from '@sharky095/paypro-airwallex';
import type { ModuleMetadata, Type } from '@nestjs/common';

/**
 * Root configuration for PayProModule.
 */
export interface PayProModuleOptions {
  /**
   * Active payment provider.
   */
  provider: PaymentProviderName;

  /**
   * Airwallex credentials when provider is `airwallex`.
   */
  airwallex?: AirwallexModuleOptions;

  /**
   * Optional logging configuration.
   */
  logging?: PayProLoggingOptions;
}

/**
 * Factory used by `forRootAsync`.
 */
export interface PayProOptionsFactory {
  createPayProOptions(): Promise<PayProModuleOptions> | PayProModuleOptions;
}

/**
 * Async configuration for PayProModule.
 */
export interface PayProModuleAsyncOptions extends Pick<ModuleMetadata, 'imports'> {
  useExisting?: Type<PayProOptionsFactory>;
  useClass?: Type<PayProOptionsFactory>;
  useFactory?: (...args: unknown[]) => Promise<PayProModuleOptions> | PayProModuleOptions;
  inject?: unknown[];
}
