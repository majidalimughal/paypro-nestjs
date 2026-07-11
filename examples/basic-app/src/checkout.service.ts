import { Injectable } from '@nestjs/common';
import { PayProService } from '@sharky095/paypro-core';
import type { Payment } from '@sharky095/paypro-common';

@Injectable()
export class CheckoutService {
  constructor(private readonly paypro: PayProService) {}

  /**
   * Creates a sample payment through the active PayPro provider.
   */
  async createSamplePayment(): Promise<Payment> {
    return this.paypro.payments.create({
      amount: 10.99,
      currency: 'USD',
      merchantOrderId: `order_${Date.now()}`,
    });
  }
}
