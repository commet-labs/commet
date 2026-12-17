---
"@commet/node": minor
"commet": minor
"@commet/next": minor
---

Sync the Node SDK, the CLI and `@commet/next` with the current API `2026-08-27` contract, where a running trial can be extended and `payout.available` is retired.

- New `subscriptions.extendTrial({ id, trialEndsAt })` moves the end of a running trial to a later date, at most 730 days from now. Nothing is charged until the new date.
- New webhook event: `trial.extended`, with `previousTrialEndsAt` and `trialEndsAt`.
- The `payout.available` webhook event is removed, with `PayoutAvailableData`. It was never sent.
- Request limits the API already enforced are now part of the types: plan codes up to 100 characters, feature codes up to 50, credit amounts up to 2,147,483,647, pauses up to 36,500 days, exchange rates with at most two decimals, non-negative `includedCredits` and `includedBalance`, and Offer amounts in a supported currency.
- CLI: `commet subscriptions extend-trial --id <id> --trial-ends-at <date>`.
- `@commet/next`: the `onTrialExtended` handler; `onPayoutAvailable` is removed.

The bundled documentation matches the current contract and guides.
