# PayPro

NestJS payment integrations with a provider-agnostic core and first-class Airwallex support.

**Maintainer:** [Majid Ali](https://github.com/majidalimughal) · `mughalmajidali101@gmail.com`

## Packages

| Package                       | Description                                            |
| ----------------------------- | ------------------------------------------------------ |
| `@sharky095/paypro-common`    | Domain types, ports, exceptions, idempotency helpers   |
| `@sharky095/paypro-core`      | `PayProModule`, facade services (`PaymentsService`, …) |
| `@sharky095/paypro-airwallex` | Airwallex adapter wrapping `@airwallex/node-sdk`       |
| `@sharky095/paypro-testing`   | `MockPaymentProvider` for unit tests                   |

Planned: `@sharky095/paypro-stripe`, `@sharky095/paypro-paypal`, `@sharky095/paypro-webhooks`.

## Install

```bash
pnpm add @sharky095/paypro-core @sharky095/paypro-airwallex @sharky095/paypro-common
```

## Quickstart

```ts
import { Module } from '@nestjs/common';
import { PayProModule } from '@sharky095/paypro-core';

@Module({
  imports: [
    PayProModule.forRoot({
      provider: 'airwallex',
      airwallex: {
        clientId: process.env.AIRWALLEX_CLIENT_ID!,
        apiKey: process.env.AIRWALLEX_API_KEY!,
        env: 'demo',
      },
      logging: { enabled: true, maskSensitive: true },
    }),
  ],
})
export class AppModule {}
```

Async configuration:

```ts
PayProModule.forRootAsync({
  imports: [ConfigModule],
  inject: [ConfigService],
  useFactory: (config: ConfigService) => ({
    provider: 'airwallex',
    airwallex: {
      clientId: config.getOrThrow('AIRWALLEX_CLIENT_ID'),
      apiKey: config.getOrThrow('AIRWALLEX_API_KEY'),
      env: config.get('AIRWALLEX_ENV', 'demo'),
    },
  }),
});
```

Usage (provider-agnostic API — no “intent” jargon):

```ts
import { Injectable } from '@nestjs/common';
import { PayProService } from '@sharky095/paypro-core';

@Injectable()
export class CheckoutService {
  constructor(private readonly paypro: PayProService) {}

  createPayment() {
    return this.paypro.payments.create({
      amount: 10.99,
      currency: 'USD',
      merchantOrderId: 'order_123',
    });
  }
}
```

## Architecture

```
App → @sharky095/paypro-core (facades) → PaymentProvider port → @sharky095/paypro-<provider> adapter → official SDK
```

Domain models (`Payment`, `Customer`, `Refund`) live in `@sharky095/paypro-common`. Provider SDKs never leak into consumer code.

## Development

```bash
pnpm install
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

## License

MIT © Majid Ali
