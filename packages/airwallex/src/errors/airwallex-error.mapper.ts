import {
  PayProAuthenticationException,
  PayProException,
  PayProNotFoundException,
  PayProProviderException,
  PayProRateLimitException,
  PayProValidationException,
} from '@sharky095/paypro-common';

interface SdkErrorLike {
  name?: string;
  message?: string;
  status?: number;
  data?: unknown;
  headers?: Record<string, string>;
}

/**
 * Maps Airwallex SDK errors into PayPro exceptions.
 * Never rethrows raw SDK errors to consumers.
 */
export class AirwallexErrorMapper {
  static toPayProException(error: unknown, correlationId?: string): PayProException {
    const sdkError = error as SdkErrorLike;
    const message = sdkError?.message ?? 'Airwallex request failed';
    const metadata = {
      provider: 'airwallex' as const,
      statusCode: sdkError?.status,
      correlationId,
      details: sanitizeDetails(sdkError?.data),
      requestId: extractRequestId(sdkError),
      code: sdkError?.name,
    };

    switch (sdkError?.name) {
      case 'ValidationError':
        return new PayProValidationException(message, metadata);
      case 'AuthenticationError':
      case 'AuthorizationError':
        return new PayProAuthenticationException(message, metadata);
      case 'NotFoundError':
        return new PayProNotFoundException(message, metadata);
      case 'RateLimitError':
        return new PayProRateLimitException(message, metadata);
      default:
        if (sdkError?.status === 400) {
          return new PayProValidationException(message, metadata);
        }
        if (sdkError?.status === 401 || sdkError?.status === 403) {
          return new PayProAuthenticationException(message, metadata);
        }
        if (sdkError?.status === 404) {
          return new PayProNotFoundException(message, metadata);
        }
        if (sdkError?.status === 429) {
          return new PayProRateLimitException(message, metadata);
        }
        return new PayProProviderException(message, metadata);
    }
  }
}

function extractRequestId(error: SdkErrorLike): string | undefined {
  const headers = error.headers ?? {};
  return headers['x-request-id'] ?? headers['X-Request-Id'];
}

function sanitizeDetails(data: unknown): Record<string, unknown> | undefined {
  if (data && typeof data === 'object' && !Array.isArray(data)) {
    return data as Record<string, unknown>;
  }
  if (data === undefined || data === null) {
    return undefined;
  }
  return { value: data };
}
