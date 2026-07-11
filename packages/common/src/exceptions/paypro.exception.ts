import type { PaymentProviderName } from '../constants/tokens';

/**
 * Metadata attached to PayPro exceptions.
 */
export interface PayProExceptionMetadata {
  provider?: PaymentProviderName;
  code?: string;
  requestId?: string;
  statusCode?: number;
  correlationId?: string;
  details?: Record<string, unknown>;
}

/**
 * Base exception for all PayPro errors.
 */
export class PayProException extends Error {
  readonly provider?: PaymentProviderName;
  readonly code?: string;
  readonly requestId?: string;
  readonly statusCode?: number;
  readonly correlationId?: string;
  readonly details?: Record<string, unknown>;

  constructor(message: string, metadata: PayProExceptionMetadata = {}) {
    super(message);
    this.name = 'PayProException';
    this.provider = metadata.provider;
    this.code = metadata.code;
    this.requestId = metadata.requestId;
    this.statusCode = metadata.statusCode;
    this.correlationId = metadata.correlationId;
    this.details = metadata.details;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/**
 * Thrown when request validation fails (maps to HTTP 400).
 */
export class PayProValidationException extends PayProException {
  constructor(message: string, metadata: PayProExceptionMetadata = {}) {
    super(message, { statusCode: 400, ...metadata });
    this.name = 'PayProValidationException';
  }
}

/**
 * Thrown when authentication fails (maps to HTTP 401).
 */
export class PayProAuthenticationException extends PayProException {
  constructor(message: string, metadata: PayProExceptionMetadata = {}) {
    super(message, { statusCode: 401, ...metadata });
    this.name = 'PayProAuthenticationException';
  }
}

/**
 * Thrown when a resource is missing (maps to HTTP 404).
 */
export class PayProNotFoundException extends PayProException {
  constructor(message: string, metadata: PayProExceptionMetadata = {}) {
    super(message, { statusCode: 404, ...metadata });
    this.name = 'PayProNotFoundException';
  }
}

/**
 * Thrown when the provider rate-limits the client (maps to HTTP 429).
 */
export class PayProRateLimitException extends PayProException {
  constructor(message: string, metadata: PayProExceptionMetadata = {}) {
    super(message, { statusCode: 429, ...metadata });
    this.name = 'PayProRateLimitException';
  }
}

/**
 * Thrown for unexpected provider failures (maps to HTTP 500).
 */
export class PayProProviderException extends PayProException {
  constructor(message: string, metadata: PayProExceptionMetadata = {}) {
    super(message, { statusCode: 500, ...metadata });
    this.name = 'PayProProviderException';
  }
}
