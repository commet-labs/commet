---
"@commet/node": minor
"commet": minor
---

Sync the Node SDK and the CLI with the current API `2026-08-27` contract:

- `usage.check` and `featureAccess.get` answer for Commet when it does not answer: after the SDK's retries, a 5xx, a timeout or a network error returns `UsageCheckFallback` or `FeatureAccessFallback`, with `allowed: true` and `fallback: true` plus the feature code (and the quantity) you sent, instead of throwing. A 4xx still throws. Their return types are now `UsageCheck | UsageCheckFallback` and `FeatureAccess | FeatureAccessFallback`, so code that reads fields such as `type`, `consumptionModel` or `usage` checks `"fallback" in result` first.
- `plans.updateDraft` accepts volume prices: `creditPurchaseTiers` for credit purchases and `topUpTiers` for balance top-ups.
- `subscriptions.create` accepts `nequi` in `paymentMethodTypes`, and transactions can return it as `paymentMethod`.
- A usage check on an unlimited metered feature returns `remaining: null`.
- New error `service_unavailable` (503 with `Retry-After`) while Commet cannot reach its database; the SDK retries it like other 503s.

The bundled documentation matches the current contract.
