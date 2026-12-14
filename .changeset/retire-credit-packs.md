---
"@commet/node": minor
"commet": minor
"@commet/next": minor
---

Sync the Node SDK, the CLI and `@commet/next` with the current API `2026-08-27` contract, which retires credit packs. Customers buy credits by quantity at the plan's price per credit with `subscriptions.purchaseCredits({ id, quantity })`.

- `creditPacks.list`, `creditPacks.create`, `creditPacks.update` and `creditPacks.delete` are deprecated. `list` always returns an empty list. `create`, `update` and `delete` no longer take pack fields, return `void`, and the API answers them with `410 endpoint_deprecated`.
- Removed types: `CreditPack` and `CreateCreditPackParams`. `UpdateCreditPackParams` keeps only `id`. Code that passes pack fields to these methods no longer compiles; those calls already fail at the API.
- `subscriptions.purchaseCredits` with `creditPackId` is rejected with `credit_pack_not_found` and charges nothing: send `quantity`. The `credit_pack_unavailable` error no longer exists.
- Plans return an empty `creditPacks` list for every country, `plans.updateDraft` only accepts an empty `creditPackPrices`, and the `credits.purchased` webhook's `creditPackName` reads `Credit purchase`.
- CLI: `commet credit-packs create` and `commet credit-packs update` no longer take pack flags.
- `@commet/next`: the `includeCreditPacks` option of `PricingMarkdown` is deprecated and does nothing. The pricing page no longer calls the credit packs endpoint or renders a credit packs section.

The bundled documentation matches the current contract and guides.
