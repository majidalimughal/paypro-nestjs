/**
 * Minimal logger contract compatible with NestJS LoggerService.
 */
export interface PayProLogger {
  log(message: string, context?: string): void;
  error(message: string, trace?: string, context?: string): void;
  warn(message: string, context?: string): void;
  debug?(message: string, context?: string): void;
  verbose?(message: string, context?: string): void;
}

/**
 * Logging configuration shared by PayPro modules.
 */
export interface PayProLoggingOptions {
  enabled?: boolean;
  maskSensitive?: boolean;
  level?: 'error' | 'warn' | 'log' | 'debug' | 'verbose';
}
