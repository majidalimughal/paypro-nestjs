import { AirwallexErrorMapper } from './errors/airwallex-error.mapper';
import {
  PayProAuthenticationException,
  PayProNotFoundException,
  PayProProviderException,
  PayProRateLimitException,
  PayProValidationException,
} from '@sharky095/paypro-common';
import {
  mapAirwallexCustomer,
  mapAirwallexPaginated,
  mapAirwallexPayment,
  mapAirwallexRefund,
} from './mappers/airwallex.mappers';
import { AirwallexPaymentsService } from './payments/airwallex-payments.service';
import { AirwallexCustomersService } from './customers/airwallex-customers.service';
import { AirwallexRefundsService } from './refunds/airwallex-refunds.service';
import type { AirwallexSdkClient } from './client/airwallex-sdk.types';

describe('AirwallexErrorMapper', () => {
  it('maps named SDK errors', () => {
    expect(
      AirwallexErrorMapper.toPayProException({ name: 'ValidationError', message: 'invalid' }),
    ).toBeInstanceOf(PayProValidationException);
    expect(
      AirwallexErrorMapper.toPayProException({ name: 'AuthenticationError', message: 'nope' }),
    ).toBeInstanceOf(PayProAuthenticationException);
    expect(
      AirwallexErrorMapper.toPayProException({ name: 'AuthorizationError', message: 'forbidden' }),
    ).toBeInstanceOf(PayProAuthenticationException);
    expect(
      AirwallexErrorMapper.toPayProException({ name: 'NotFoundError', message: 'gone' }),
    ).toBeInstanceOf(PayProNotFoundException);
    expect(
      AirwallexErrorMapper.toPayProException({ name: 'RateLimitError', message: 'slow' }),
    ).toBeInstanceOf(PayProRateLimitException);
    expect(
      AirwallexErrorMapper.toPayProException({ name: 'ServerError', message: 'boom', status: 500 }),
    ).toBeInstanceOf(PayProProviderException);
  });

  it('maps by status and sanitizes details', () => {
    expect(AirwallexErrorMapper.toPayProException({ status: 400, message: 'x' })).toBeInstanceOf(
      PayProValidationException,
    );
    expect(AirwallexErrorMapper.toPayProException({ status: 403, message: 'x' })).toBeInstanceOf(
      PayProAuthenticationException,
    );
    expect(AirwallexErrorMapper.toPayProException({ status: 404, message: 'x' })).toBeInstanceOf(
      PayProNotFoundException,
    );
    expect(AirwallexErrorMapper.toPayProException({ status: 429, message: 'x' })).toBeInstanceOf(
      PayProRateLimitException,
    );
    const withDetails = AirwallexErrorMapper.toPayProException({
      message: 'x',
      data: { code: 'E1' },
      headers: { 'x-request-id': 'req_1' },
    });
    expect(withDetails.requestId).toBe('req_1');
    expect(withDetails.details).toEqual({ code: 'E1' });
    expect(AirwallexErrorMapper.toPayProException({ message: 'x', data: 'raw' }).details).toEqual({
      value: 'raw',
    });
  });
});

describe('Airwallex mappers', () => {
  it('maps payment status variants', () => {
    expect(mapAirwallexPayment({ status: 'REQUIRES_PAYMENT_METHOD' }).status).toBe(
      'requires_payment_method',
    );
    expect(mapAirwallexPayment({ status: 'REQUIRES_CUSTOMER_ACTION' }).status).toBe(
      'requires_customer_action',
    );
    expect(mapAirwallexPayment({ status: 'REQUIRES_CAPTURE' }).status).toBe('requires_capture');
    expect(mapAirwallexPayment({ status: 'PENDING' }).status).toBe('pending');
    expect(mapAirwallexPayment({ status: 'CANCELLED' }).status).toBe('cancelled');
    expect(mapAirwallexPayment({ status: 'FAILED' }).status).toBe('failed');
    expect(mapAirwallexPayment({ status: 'OTHER' }).status).toBe('unknown');
    expect(mapAirwallexPayment(null).id).toBe('');
  });

  it('maps customer, refund, and pagination edge cases', () => {
    expect(
      mapAirwallexCustomer({
        id: 'cus_1',
        email: 'a@b.com',
        metadata: { a: 1 },
      }).metadata,
    ).toEqual({ a: '1' });

    expect(mapAirwallexRefund({ status: 'RECEIVED', payment_id: 'p1' }).status).toBe('pending');
    expect(mapAirwallexRefund({ status: 'FAILED' }).status).toBe('failed');
    expect(mapAirwallexRefund({ status: 'CANCELLED' }).status).toBe('cancelled');
    expect(mapAirwallexRefund({ status: 'WEIRD' }).status).toBe('unknown');

    expect(mapAirwallexPaginated({}, mapAirwallexPayment)).toEqual({
      items: [],
      hasMore: false,
      nextCursor: undefined,
      totalCount: undefined,
    });
  });
});

describe('Airwallex services', () => {
  const createMockClient = (): AirwallexSdkClient =>
    ({
      paymentAcceptance: {
        paymentIntents: {
          create: jest.fn().mockResolvedValue({
            id: 'int_1',
            amount: 10.99,
            currency: 'USD',
            status: 'REQUIRES_PAYMENT_METHOD',
          }),
          getById: jest.fn().mockResolvedValue({
            id: 'int_1',
            amount: 10.99,
            currency: 'USD',
            status: 'SUCCEEDED',
          }),
          confirm: jest.fn().mockResolvedValue({
            id: 'int_1',
            amount: 10.99,
            currency: 'USD',
            status: 'SUCCEEDED',
          }),
          capture: jest.fn().mockResolvedValue({
            id: 'int_1',
            amount: 10.99,
            currency: 'USD',
            status: 'SUCCEEDED',
            captured_amount: 10.99,
          }),
          cancel: jest.fn().mockResolvedValue({
            id: 'int_1',
            amount: 10.99,
            currency: 'USD',
            status: 'CANCELLED',
          }),
          getList: jest.fn().mockResolvedValue({ items: [], has_more: false }),
        },
        customers: {
          create: jest.fn().mockResolvedValue({ id: 'cus_1', email: 'a@b.com' }),
          getById: jest.fn().mockResolvedValue({ id: 'cus_1', email: 'a@b.com' }),
          update: jest.fn().mockResolvedValue({ id: 'cus_1', email: 'b@c.com' }),
          getList: jest.fn().mockResolvedValue({ items: [], has_more: false }),
        },
        refunds: {
          create: jest.fn().mockResolvedValue({
            id: 'ref_1',
            payment_intent_id: 'int_1',
            amount: 5,
            currency: 'USD',
            status: 'SETTLED',
          }),
          getById: jest.fn().mockResolvedValue({
            id: 'ref_1',
            payment_intent_id: 'int_1',
            amount: 5,
            currency: 'USD',
            status: 'SETTLED',
          }),
          getList: jest.fn().mockResolvedValue({ items: [], has_more: false }),
        },
      },
    }) as AirwallexSdkClient;

  it('covers payment port methods', async () => {
    const client = createMockClient();
    const service = new AirwallexPaymentsService(client);
    await service.create(
      {
        amount: 10.99,
        currency: 'USD',
        paymentMethod: { type: 'card' },
      },
      { idempotencyKey: 'key-1' },
    );
    await service.retrieve('int_1');
    await service.confirm('int_1', { paymentMethod: { type: 'card' }, returnUrl: 'https://x' });
    await service.capture('int_1', { amount: 10 });
    await service.cancel('int_1', { reason: 'requested' });
    await service.list({ status: 'succeeded', pageSize: 10 });
    expect(client.paymentAcceptance.paymentIntents.create).toHaveBeenCalled();
  });

  it('covers customer and refund ports and maps failures', async () => {
    const client = createMockClient();
    const customers = new AirwallexCustomersService(client);
    const refunds = new AirwallexRefundsService(client);

    await customers.create({ email: 'a@b.com' });
    await customers.retrieve('cus_1');
    await customers.update('cus_1', { email: 'b@c.com' });
    await customers.list({ pageSize: 5 });

    await refunds.create({ paymentId: 'int_1', amount: 5 });
    await refunds.retrieve('ref_1');
    await refunds.list({ paymentId: 'int_1' });

    (client.paymentAcceptance.customers.create as jest.Mock).mockRejectedValue({
      name: 'ValidationError',
      message: 'bad',
    });
    await expect(customers.create({ email: 'bad' })).rejects.toBeInstanceOf(
      PayProValidationException,
    );
  });
});
