import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import {
  PAYPRO_LOGGER,
  PAYPRO_OPTIONS,
  maskSensitiveData,
  type PayProLogger,
  type PayProLoggingOptions,
} from '@sharky095/paypro-common';
import type { PayProModuleOptions } from '../interfaces/paypro-module-options.interface';

/**
 * Thin logging helper with optional sensitive-field masking.
 */
@Injectable()
export class PayProLoggerService {
  private readonly nestLogger = new Logger('PayPro');
  private readonly logging: PayProLoggingOptions;

  constructor(
    @Inject(PAYPRO_OPTIONS) options: PayProModuleOptions,
    @Optional() @Inject(PAYPRO_LOGGER) private readonly customLogger?: PayProLogger,
  ) {
    this.logging = {
      enabled: options.logging?.enabled ?? false,
      maskSensitive: options.logging?.maskSensitive ?? true,
      level: options.logging?.level ?? 'log',
    };
  }

  /**
   * Logs a message when logging is enabled.
   */
  log(message: string, payload?: unknown): void {
    if (!this.logging.enabled) {
      return;
    }
    const safe = this.logging.maskSensitive ? maskSensitiveData(payload) : payload;
    const text = safe === undefined ? message : `${message} ${JSON.stringify(safe)}`;
    if (this.customLogger) {
      this.customLogger.log(text, 'PayPro');
      return;
    }
    this.nestLogger.log(text);
  }
}
