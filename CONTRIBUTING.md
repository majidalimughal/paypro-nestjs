# Contributing to PayPro

Thanks for contributing.

## Setup

1. Fork and clone the repository
2. Use Node.js 20+
3. `pnpm install`
4. `pnpm test` and `pnpm build`

## Guidelines

- Follow Conventional Commits (`feat:`, `fix:`, `docs:`, …)
- Keep public APIs provider-agnostic (`Payment`, not Intent/Order/Charge)
- New gateways belong in `@sharky095/paypro-<provider>` implementing `PaymentProvider`
- Prefer wrapping official SDKs; avoid raw HTTP unless the SDK lacks an endpoint
- Add unit tests for mappers, error mapping, and module wiring
- Do not log secrets; use masking helpers from `@sharky095/paypro-common`

## Pull requests

- Keep PRs focused
- Include tests for behavior changes
- Ensure CI is green (`typecheck`, `lint`, `test`, `build`)

## Code of conduct

See [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md).
