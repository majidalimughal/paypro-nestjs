/**
 * Injection tokens used across PayPro packages.
 */
export const PAYPRO_OPTIONS = Symbol('PAYPRO_OPTIONS');
export const PAYPRO_PROVIDER = Symbol('PAYPRO_PROVIDER');
export const PAYPRO_LOGGER = Symbol('PAYPRO_LOGGER');

/**
 * Supported payment provider identifiers.
 */
export type PaymentProviderName = 'airwallex' | 'stripe' | 'paypal' | (string & {});

/**
 * Default sensitive field names that must never appear in logs.
 */
export const SENSITIVE_FIELD_NAMES = [
  'apiKey',
  'api_key',
  'clientSecret',
  'client_secret',
  'password',
  'cvc',
  'cvv',
  'number',
  'cardNumber',
  'card_number',
] as const;
