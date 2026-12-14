---
"@commet/node": minor
"commet": minor
"@commet/next": minor
---

Sync the Node SDK, the CLI and `@commet/next` with the current API `2026-08-27` contract, where purchased credits and loaded balance can expire a number of months after each purchase.

- `plans.create`, `plans.update` and `plans.updateDraft` (`rules.purchaseExpiry`) accept `purchaseExpiry: { count, interval: "month" }`, from 1 to 120 months, or `null` so purchases never expire. `Plan` returns `purchaseExpiry`.
- `Subscription` returns `credits.nextExpiration` and `balance.nextExpiration`: the purchased amount that expires next and its `expiresAt`, or `null` when nothing purchased has an expiry date.
- New webhook events: `credits.purchase_expired` and `balance.purchase_expired`.
- CLI: `--purchase-expiry` on `commet plans create` and `commet plans update`.
- `@commet/next`: the `onCreditsPurchaseExpired` and `onBalancePurchaseExpired` handlers.

The bundled documentation matches the current contract and guides.
