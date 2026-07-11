/**
 * Configuration for the Airwallex provider adapter.
 */
export interface AirwallexModuleOptions {
  /**
   * Airwallex API client id.
   */
  clientId: string;

  /**
   * Airwallex API key.
   */
  apiKey: string;

  /**
   * API environment.
   * @default 'demo'
   */
  env?: 'demo' | 'prod';

  /**
   * Airwallex API version date string.
   */
  apiVersion?: string;

  /**
   * Request timeout in milliseconds.
   * @default 30000
   */
  timeout?: number;

  /**
   * Number of SDK-level retries.
   * @default 1
   */
  retry?: number;

  /**
   * Base delay between retries in milliseconds.
   */
  retryDelay?: number;

  /**
   * Enable Airwallex SDK telemetry.
   * @default true
   */
  enableTelemetry?: boolean;
}

export const AIRWALLEX_OPTIONS = Symbol('AIRWALLEX_OPTIONS');
export const AIRWALLEX_CLIENT = Symbol('AIRWALLEX_CLIENT');
