import { Module } from '@nestjs/common';
import { PayProModule } from '@sharky095/paypro-core';
import { MockPaymentProvider } from '@sharky095/paypro-testing';
import { CheckoutController } from './checkout.controller';
import { CheckoutService } from './checkout.service';

/**
 * Example Nest application using PayPro with a mock provider.
 *
 * Production Airwallex setup:
 * ```ts
 * PayProModule.forRoot({
 *   provider: 'airwallex',
 *   airwallex: {
 *     clientId: process.env.AIRWALLEX_CLIENT_ID!,
 *     apiKey: process.env.AIRWALLEX_API_KEY!,
 *     env: 'demo',
 *   },
 * })
 * ```
 */
@Module({
  imports: [PayProModule.forTesting(new MockPaymentProvider())],
  controllers: [CheckoutController],
  providers: [CheckoutService],
})
export class AppModule {}
