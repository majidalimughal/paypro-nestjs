import { resolveIdempotencyKey } from './resolve-idempotency-key';
import { maskSensitiveData } from '../logging/mask-sensitive-data';
import {
  PayProAuthenticationException,
  PayProException,
  PayProNotFoundException,
  PayProProviderException,
  PayProRateLimitException,
  PayProValidationException,
} from '../exceptions/paypro.exception';

describe('resolveIdempotencyKey', () => {
  it('returns the provided key when present', () => {
    expect(resolveIdempotencyKey({ idempotencyKey: ' order-1 ' })).toBe('order-1');
  });

  it('generates a uuid when omitted or blank', () => {
    expect(resolveIdempotencyKey()).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );
    expect(resolveIdempotencyKey({ idempotencyKey: '   ' })).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );
  });
});

describe('maskSensitiveData', () => {
  it('masks nested sensitive fields and arrays', () => {
    const masked = maskSensitiveData({
      apiKey: 'secret',
      nested: { clientSecret: 'hidden', amount: 10 },
      list: [{ password: 'x' }, 'ok'],
    }) as Record<string, unknown>;

    expect(masked.apiKey).toBe('***');
    expect((masked.nested as Record<string, unknown>).clientSecret).toBe('***');
    expect((masked.nested as Record<string, unknown>).amount).toBe(10);
    expect((masked.list as unknown[])[0]).toEqual({ password: '***' });
    expect((masked.list as unknown[])[1]).toBe('ok');
    expect(maskSensitiveData('plain')).toBe('plain');
  });
});

describe('PayPro exceptions', () => {
  it('sets default status codes', () => {
    expect(new PayProValidationException('bad').statusCode).toBe(400);
    expect(new PayProAuthenticationException('auth').statusCode).toBe(401);
    expect(new PayProNotFoundException('missing').statusCode).toBe(404);
    expect(new PayProRateLimitException('slow').statusCode).toBe(429);
    expect(new PayProProviderException('boom').statusCode).toBe(500);
    expect(new PayProException('base').name).toBe('PayProException');
  });
});
