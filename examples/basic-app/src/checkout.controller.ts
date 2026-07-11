import { Controller, Get, Post } from '@nestjs/common';
import { CheckoutService } from './checkout.service';

@Controller('checkout')
export class CheckoutController {
  constructor(private readonly checkout: CheckoutService) {}

  @Get('health')
  health(): { ok: true } {
    return { ok: true };
  }

  @Post('payments')
  createPayment() {
    return this.checkout.createSamplePayment();
  }
}
