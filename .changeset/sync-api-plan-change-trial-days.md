---
"@commet/node": minor
"commet": minor
---

Sync the Node SDK and the CLI with the current API `2026-08-27` contract, where a change from a free plan to a paid plan can carry trial days and a deleted customer's `externalId` creates a new customer.

- `subscriptions.changePlan` and `subscriptions.previewChange` accept `customTrialDays` (0 to 730) on a change from a free plan to a paid plan. It replaces the price's trial; when that trial needs a payment method, the response's `checkoutUrl` saves one with nothing charged and the trial starts then.
- `customers.create` and `customers.createBatch` with the `externalId` of a deleted customer create a new customer. The `customer_deleted` error code is retired.
- CLI: `--custom-trial-days <number>` on `commet subscriptions change-plan` and `commet subscriptions preview-change`.

The bundled documentation matches the current contract and guides.
