import { SENSITIVE_FIELD_NAMES } from '../constants/tokens';

const MASK = '***';

/**
 * Recursively masks sensitive fields in an object for safe logging.
 *
 * @param value - Arbitrary value to sanitize
 * @param sensitiveKeys - Field names to mask (case-insensitive)
 * @returns A deep-cloned value with secrets replaced
 */
export function maskSensitiveData(
  value: unknown,
  sensitiveKeys: readonly string[] = SENSITIVE_FIELD_NAMES,
): unknown {
  const sensitive = new Set(sensitiveKeys.map((key) => key.toLowerCase()));

  if (Array.isArray(value)) {
    return value.map((item) => maskSensitiveData(item, sensitiveKeys));
  }

  if (value !== null && typeof value === 'object') {
    const result: Record<string, unknown> = {};
    for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
      result[key] = sensitive.has(key.toLowerCase())
        ? MASK
        : maskSensitiveData(nested, sensitiveKeys);
    }
    return result;
  }

  return value;
}
