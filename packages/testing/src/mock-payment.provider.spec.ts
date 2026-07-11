import { MockPaymentProvider } from './mock-payment.provider';

describe('MockPaymentProvider', () => {
  it('creates and confirms a payment', async () => {
    const provider = new MockPaymentProvider();
    const payment = await provider.payments.create({ amount: 12, currency: 'USD' });
    expect(payment.id).toMatch(/^pay_/);
    const confirmed = await provider.payments.confirm(payment.id);
    expect(confirmed.status).toBe('succeeded');
  });

  it('creates customers and refunds', async () => {
    const provider = new MockPaymentProvider();
    const customer = await provider.customers.create({ email: 'a@b.com' });
    const payment = await provider.payments.create({
      amount: 5,
      currency: 'USD',
      customerId: customer.id,
    });
    const refund = await provider.refunds.create({ paymentId: payment.id, amount: 5 });
    expect(refund.paymentId).toBe(payment.id);
    expect(refund.status).toBe('succeeded');
  });

  it('supports capture, cancel, list, update, and reset', async () => {
    const provider = new MockPaymentProvider();
    const payment = await provider.payments.create({ amount: 20, currency: 'USD' });
    await provider.payments.capture(payment.id, { amount: 10 });
    const listed = await provider.payments.list();
    expect(listed.items).toHaveLength(1);

    const cancelled = await provider.payments.create({ amount: 1, currency: 'USD' });
    await provider.payments.cancel(cancelled.id);
    expect((await provider.payments.retrieve(cancelled.id)).status).toBe('cancelled');

    const customer = await provider.customers.create({ email: 'x@y.com', firstName: 'A' });
    const updated = await provider.customers.update(customer.id, { lastName: 'B' });
    expect(updated.lastName).toBe('B');
    expect((await provider.customers.list()).items).toHaveLength(1);
    expect((await provider.customers.retrieve(customer.id)).email).toBe('x@y.com');

    const refund = await provider.refunds.create({ paymentId: payment.id });
    expect(await provider.refunds.retrieve(refund.id)).toMatchObject({ id: refund.id });
    expect((await provider.refunds.list()).items.length).toBeGreaterThan(0);

    provider.reset();
    expect((await provider.payments.list()).items).toHaveLength(0);
  });

  it('throws when resources are missing', async () => {
    const provider = new MockPaymentProvider();
    await expect(provider.payments.retrieve('missing')).rejects.toThrow('not found');
    await expect(provider.customers.retrieve('missing')).rejects.toThrow('not found');
    await expect(provider.refunds.retrieve('missing')).rejects.toThrow('not found');
  });
});
