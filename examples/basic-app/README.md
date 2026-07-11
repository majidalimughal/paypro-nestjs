# PayPro example — basic NestJS app

Demonstrates `@paypro/core` with `@paypro/testing`'s `MockPaymentProvider`.

```bash
pnpm install
pnpm --filter @paypro/example-basic-app start
```

Then:

```bash
curl -X POST http://localhost:3000/checkout/payments
```

To use Airwallex instead, replace `PayProModule.forTesting(...)` with:

```ts
PayProModule.forRoot({
  provider: 'airwallex',
  airwallex: {
    clientId: process.env.AIRWALLEX_CLIENT_ID!,
    apiKey: process.env.AIRWALLEX_API_KEY!,
    env: 'demo',
  },
});
```
