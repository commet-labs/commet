---
"@commet/node": minor
"commet": minor
---

Sync the Node SDK and the CLI with the current API `2026-08-27` contract:

- Every request takes one flat object. Field descriptions say which fields are required together or cannot be combined, and the API rejects an invalid combination with a message that names the fields. `portal.getUrl` and `testClock.advance` take their parameters as an optional object; the API still requires `email` or `customerId`, and `advanceDays` or `frozenTime`.
- Wherever a plan or feature ID is accepted (`planId`, `planIds`, `featureId`), its code works too. `promoCodes.get` also accepts the code customers enter, in any letter case.
- `subscriptions.changePlan` and `subscriptions.previewChange` accept `planCode` (a plan code, or `<plan code>:<experiment code>` for a running experiment's latest version) and `planVersionId`.
- Offers accept and return `planIds` and `billingInterval` to limit the plans and billing interval they apply to.
- `subscriptions.list` accepts `limit` and `cursor`.
- The `subscription.plan_changed` and `subscription.plan_change_scheduled` webhook payloads carry `cancelReason`.
- `subscriptions.purchaseCredits`, `subscriptions.topupBalance` and `subscriptions.activateAddon` also return `requires_checkout` when `successUrl` was sent and the saved payment method was declined.

The CLI adds the matching `--plan-code`, `--plan-version-id`, `--plan-ids`, `--billing-interval`, `--limit` and `--cursor` flags, and leaves field combination checks to the API. The bundled documentation matches the current contract.
