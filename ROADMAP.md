# Roadmap

## v1.0 (current foundation)

- [x] Provider-agnostic ports and domain models
- [x] Airwallex adapter (payments, customers, refunds)
- [x] NestJS `PayProModule` DX
- [x] Testing utilities
- [x] CI (typecheck, lint, test, build)

## v1.1

- [ ] `@sharky095/paypro-webhooks` — signature verification, typed events, decorators
- [ ] Expanded payment method helpers
- [ ] Swagger/OpenAPI decorators for common DTOs

## v1.2

- [ ] OpenTelemetry / Prometheus hooks
- [ ] Semantic-release and automated npm publish

## Future providers

- [ ] `@sharky095/paypro-stripe`
- [ ] `@sharky095/paypro-paypal`
- [ ] Additional gateways via the same `PaymentProvider` contract
