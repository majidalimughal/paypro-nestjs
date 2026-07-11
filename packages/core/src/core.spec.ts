import {
  BadRequestException,
  HttpException,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import {
  PayProAuthenticationException,
  PayProNotFoundException,
  PayProProviderException,
  PayProRateLimitException,
  PayProValidationException,
  type PaymentProvider,
} from '@sharky095/paypro-common';
import { PayProExceptionMapper } from './errors/paypro-exception.mapper';
import { PaymentsService } from './services/payments.service';
import { CustomersService } from './services/customers.service';
import { RefundsService } from './services/refunds.service';
import { PayProService } from './services/paypro.service';
import { PayProLoggerService } from './logging/paypro-logger.service';
import { PayProModule } from './paypro.module';

function createProvider(): PaymentProvider {
  return {
    name: 'mock',
    payments: {
      create: jest.fn().mockResolvedValue({
        id: 'pay_1',
        amount: 1,
        currency: 'USD',
        status: 'pending',
        provider: 'mock',
      }),
      retrieve: jest.fn().mockResolvedValue({
        id: 'pay_1',
        amount: 1,
        currency: 'USD',
        status: 'pending',
        provider: 'mock',
      }),
      confirm: jest.fn().mockResolvedValue({
        id: 'pay_1',
        amount: 1,
        currency: 'USD',
        status: 'succeeded',
        provider: 'mock',
      }),
      capture: jest.fn().mockResolvedValue({
        id: 'pay_1',
        amount: 1,
        currency: 'USD',
        status: 'succeeded',
        provider: 'mock',
      }),
      cancel: jest.fn().mockResolvedValue({
        id: 'pay_1',
        amount: 1,
        currency: 'USD',
        status: 'cancelled',
        provider: 'mock',
      }),
      list: jest.fn().mockResolvedValue({ items: [], hasMore: false }),
    },
    customers: {
      create: jest.fn().mockResolvedValue({ id: 'cus_1', provider: 'mock' }),
      retrieve: jest.fn().mockResolvedValue({ id: 'cus_1', provider: 'mock' }),
      update: jest.fn().mockResolvedValue({ id: 'cus_1', provider: 'mock' }),
      list: jest.fn().mockResolvedValue({ items: [], hasMore: false }),
    },
    refunds: {
      create: jest.fn().mockResolvedValue({
        id: 'ref_1',
        paymentId: 'pay_1',
        amount: 1,
        currency: 'USD',
        status: 'succeeded',
        provider: 'mock',
      }),
      retrieve: jest.fn().mockResolvedValue({
        id: 'ref_1',
        paymentId: 'pay_1',
        amount: 1,
        currency: 'USD',
        status: 'succeeded',
        provider: 'mock',
      }),
      list: jest.fn().mockResolvedValue({ items: [], hasMore: false }),
    },
  };
}

describe('PayProExceptionMapper', () => {
  const mapper = new PayProExceptionMapper();

  it('maps all PayPro exception types', () => {
    expect(mapper.toHttpException(new PayProValidationException('bad'))).toBeInstanceOf(
      BadRequestException,
    );
    expect(mapper.toHttpException(new PayProAuthenticationException('nope'))).toBeInstanceOf(
      UnauthorizedException,
    );
    expect(mapper.toHttpException(new PayProNotFoundException('gone'))).toBeInstanceOf(
      NotFoundException,
    );
    expect(mapper.toHttpException(new PayProRateLimitException('slow')).getStatus()).toBe(429);
    expect(mapper.toHttpException(new PayProProviderException('boom'))).toBeInstanceOf(
      InternalServerErrorException,
    );
    expect(() => mapper.toHttpException(new Error('x'))).toThrow('x');
  });
});

describe('Facade services', () => {
  it('delegates payments/customers/refunds and maps errors', async () => {
    const provider = createProvider();
    const mapper = new PayProExceptionMapper();
    const logger = {
      log: jest.fn(),
    } as unknown as PayProLoggerService;

    const payments = new PaymentsService(provider, mapper, logger);
    const customers = new CustomersService(provider, mapper);
    const refunds = new RefundsService(provider, mapper);
    const paypro = new PayProService(provider, payments, customers, refunds);

    expect(paypro.providerName).toBe('mock');
    await payments.create({ amount: 1, currency: 'USD' });
    await payments.retrieve('pay_1');
    await payments.confirm('pay_1');
    await payments.capture('pay_1');
    await payments.cancel('pay_1');
    await payments.list();
    await customers.create({ email: 'a@b.com' });
    await customers.retrieve('cus_1');
    await customers.update('cus_1', { email: 'b@c.com' });
    await customers.list();
    await refunds.create({ paymentId: 'pay_1' });
    await refunds.retrieve('ref_1');
    await refunds.list();

    const fail = new PayProValidationException('bad');
    for (const method of ['retrieve', 'confirm', 'capture', 'cancel', 'list'] as const) {
      (provider.payments[method] as jest.Mock).mockRejectedValueOnce(fail);
    }
    await expect(payments.retrieve('x')).rejects.toBeInstanceOf(BadRequestException);
    await expect(payments.confirm('x')).rejects.toBeInstanceOf(BadRequestException);
    await expect(payments.capture('x')).rejects.toBeInstanceOf(BadRequestException);
    await expect(payments.cancel('x')).rejects.toBeInstanceOf(BadRequestException);
    await expect(payments.list()).rejects.toBeInstanceOf(BadRequestException);

    (provider.payments.create as jest.Mock).mockRejectedValueOnce(fail);
    await expect(payments.create({ amount: 1, currency: 'USD' })).rejects.toBeInstanceOf(
      BadRequestException,
    );

    (provider.customers.create as jest.Mock).mockRejectedValueOnce(fail);
    (provider.customers.retrieve as jest.Mock).mockRejectedValueOnce(
      new PayProNotFoundException('missing'),
    );
    (provider.customers.update as jest.Mock).mockRejectedValueOnce(fail);
    (provider.customers.list as jest.Mock).mockRejectedValueOnce(fail);
    await expect(customers.create({})).rejects.toBeInstanceOf(BadRequestException);
    await expect(customers.retrieve('x')).rejects.toBeInstanceOf(NotFoundException);
    await expect(customers.update('x', {})).rejects.toBeInstanceOf(BadRequestException);
    await expect(customers.list()).rejects.toBeInstanceOf(BadRequestException);

    (provider.refunds.create as jest.Mock).mockRejectedValueOnce(
      new PayProRateLimitException('slow'),
    );
    (provider.refunds.retrieve as jest.Mock).mockRejectedValueOnce(fail);
    (provider.refunds.list as jest.Mock).mockRejectedValueOnce(fail);
    await expect(refunds.create({ paymentId: 'pay_1' })).rejects.toBeInstanceOf(HttpException);
    await expect(refunds.retrieve('x')).rejects.toBeInstanceOf(BadRequestException);
    await expect(refunds.list()).rejects.toBeInstanceOf(BadRequestException);
  });
});

describe('PayProLoggerService', () => {
  it('skips logs when disabled and masks when enabled', () => {
    const disabled = new PayProLoggerService({ provider: 'mock', logging: { enabled: false } });
    expect(() => disabled.log('hi', { apiKey: 'secret' })).not.toThrow();

    const custom = { log: jest.fn(), error: jest.fn(), warn: jest.fn() };
    const enabled = new PayProLoggerService(
      { provider: 'mock', logging: { enabled: true, maskSensitive: true } },
      custom,
    );
    enabled.log('hi', { apiKey: 'secret' });
    expect(custom.log).toHaveBeenCalledWith(expect.stringContaining('***'), 'PayPro');

    const nestOnly = new PayProLoggerService({
      provider: 'mock',
      logging: { enabled: true, maskSensitive: false },
    });
    expect(() => nestOnly.log('plain', { apiKey: 'visible' })).not.toThrow();
  });
});

describe('PayProModule', () => {
  it('validates airwallex options in forRoot', () => {
    expect(() =>
      PayProModule.forRoot({
        provider: 'airwallex',
        airwallex: { clientId: 'id', apiKey: 'key', env: 'demo' },
      }),
    ).not.toThrow();

    expect(() => PayProModule.forRoot({ provider: 'airwallex' })).toThrow(/airwallex/);
    expect(() => PayProModule.forRoot({ provider: 'stripe' as never })).toThrow(/Unsupported/);
    expect(() => PayProModule.forRootAsync({})).toThrow(/useFactory/);
  });

  it('creates a testing module', () => {
    const module = PayProModule.forTesting(createProvider());
    expect(module.exports).toBeDefined();
  });
});
