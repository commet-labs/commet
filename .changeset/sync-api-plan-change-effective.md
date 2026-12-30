---
"@commet/node": minor
"commet": minor
---

Sync the Node SDK and the CLI with the current API `2026-08-27` contract, where a plan change can choose when it applies and move a customer to any paid plan.

- `subscriptions.changePlan` and `subscriptions.previewChange` accept `effective` (`"now"` or `"period_end"`) on a change between paid plans. With it, the new plan can be any paid plan of the organization, inside or outside the subscription's plan group. Without it, the plan group's order and the billing interval decide as before.
- `PreviewChange` returns `currentPlanOverage` and `newPlanExtraSeats` when `effective` is `"now"`, and `estimatedTotal` includes them.
- `offers.update` returns `409 offer_terms_locked` when it changes the phases, prices or durations of an Offer that a checkout or subscription already used.
- `subscriptions.cancel` with `immediate: true` also ends a subscription already scheduled to cancel.
- CLI: `--effective <effective>` on `commet subscriptions change-plan` and `commet subscriptions preview-change`.

The bundled documentation matches the current contract and guides.
