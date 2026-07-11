import { Injectable, Inject } from '@nestjs/common';
import { Airwallex } from '@airwallex/node-sdk';
import { AIRWALLEX_OPTIONS, type AirwallexModuleOptions } from '../airwallex-options';
import type { AirwallexSdkClient } from './airwallex-sdk.types';

/**
 * Creates and caches a singleton Airwallex SDK client.
 */
@Injectable()
export class AirwallexClientFactory {
  private client: AirwallexSdkClient | undefined;

  constructor(
    @Inject(AIRWALLEX_OPTIONS)
    private readonly options: AirwallexModuleOptions,
  ) {}

  /**
   * Returns the shared Airwallex SDK instance.
   */
  getClient(): AirwallexSdkClient {
    if (!this.client) {
      this.client = new Airwallex({
        clientId: this.options.clientId,
        apiKey: this.options.apiKey,
        env: this.options.env ?? 'demo',
        apiVersion: this.options.apiVersion,
        timeout: this.options.timeout,
        retry: this.options.retry,
        retryDelay: this.options.retryDelay,
        enableTelemetry: this.options.enableTelemetry,
      }) as unknown as AirwallexSdkClient;
    }
    return this.client;
  }
}
