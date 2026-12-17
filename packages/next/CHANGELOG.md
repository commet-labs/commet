# @commet/next

## 1.9.0

### Minor Changes

- 91bae77: Sync the Node SDK, the CLI and `@commet/next` with the current API `2026-08-27` contract, where a running trial can be extended and `payout.available` is retired.

  - New `subscriptions.extendTrial({ id, trialEndsAt })` moves the end of a running trial to a later date, at most 730 days from now. Nothing is charged until the new date.
  - New webhook event: `trial.extended`, with `previousTrialEndsAt` and `trialEndsAt`.
  - The `payout.available` webhook event is removed, with `PayoutAvailableData`. It was never sent.
  - CLI: `commet subscriptions extend-trial --id <id> --trial-ends-at <date>`.
  - `@commet/next`: the `onTrialExtended` handler; `onPayoutAvailable` is removed.

  The bundled documentation matches the current contract and guides, including the request limits the API enforces: plan codes up to 100 characters, feature codes up to 50, credit amounts up to 2,147,483,647, pauses up to 36,500 days, exchange rates with at most two decimals, non-negative `includedCredits` and `includedBalance`, and Offer amounts in a supported currency.

## 1.8.0

### Minor Changes

- 036b094: Sync the Node SDK, the CLI and `@commet/next` with the current API `2026-08-27` contract, where purchased credits and loaded balance can expire a number of months after each purchase.

  - `plans.create`, `plans.update` and `plans.updateDraft` (`rules.purchaseExpiry`) accept `purchaseExpiry: { count, interval: "month" }`, from 1 to 120 months, or `null` so purchases never expire. `Plan` returns `purchaseExpiry`.
  - `Subscription` returns `credits.nextExpiration` and `balance.nextExpiration`: the purchased amount that expires next and its `expiresAt`, or `null` when nothing purchased has an expiry date.
  - New webhook events: `credits.purchase_expired` and `balance.purchase_expired`.
  - CLI: `--purchase-expiry` on `commet plans create` and `commet plans update`.
  - `@commet/next`: the `onCreditsPurchaseExpired` and `onBalancePurchaseExpired` handlers.

  The bundled documentation matches the current contract and guides.

## 1.7.0

### Minor Changes

- 5b0c900: Sync the Node SDK, the CLI and `@commet/next` with the current API `2026-08-27` contract, which retires credit packs. Customers buy credits by quantity at the plan's price per credit with `subscriptions.purchaseCredits({ id, quantity })`.

  - `creditPacks.list`, `creditPacks.create`, `creditPacks.update` and `creditPacks.delete` are deprecated. `list` always returns an empty list. `create`, `update` and `delete` no longer take pack fields, return `void`, and the API answers them with `410 endpoint_deprecated`.
  - Removed types: `CreditPack` and `CreateCreditPackParams`. `UpdateCreditPackParams` keeps only `id`. Code that passes pack fields to these methods no longer compiles; those calls already fail at the API.
  - `subscriptions.purchaseCredits` with `creditPackId` is rejected with `credit_pack_not_found` and charges nothing: send `quantity`. The `credit_pack_unavailable` error no longer exists.
  - Plans return an empty `creditPacks` list for every country, `plans.updateDraft` only accepts an empty `creditPackPrices`, and the `credits.purchased` webhook's `creditPackName` reads `Credit purchase`.
  - CLI: `commet credit-packs create` and `commet credit-packs update` no longer take pack flags.
  - `@commet/next`: the `includeCreditPacks` option of `PricingMarkdown` is deprecated and does nothing. The pricing page no longer calls the credit packs endpoint or renders a credit packs section.

  The bundled documentation matches the current contract and guides.

## 1.6.1

### Patch Changes

- d14b33e: README corrections only, no code changes:

  - `@commet/next`: plan changes fire `subscription.plan_changed` (`onSubscriptionPlanChanged`), not `onSubscriptionUpdated`.
  - `@commet/node`: the quick start uses one feature code and the created customer's ID, and `apiKey: process.env.COMMET_API_KEY!` compiles under strict TypeScript.
  - `@commet/node` and `commet`: `commet pull` writes `commet.config.ts`. It does not generate types, so the READMEs no longer promise autocomplete for plan and feature codes.
  - `commet`: the command list now includes `create`, `agents`, `doctor` and the API resource command groups.

## 1.6.0

### Minor Changes

- ea3a487: Sync the Node SDK, the CLI and the Next.js webhooks with the current API `2026-08-27` contract, which adds plan versions:

  - Plans have versions. Editing a plan publishes a new version, and existing subscriptions stay on theirs until moved. `plans.listVersions`, `plans.getVersion`, `plans.compareVersions` and `plans.createVersion` read and publish versions; `plans.createDraft`, `plans.updateDraft`, `plans.publishDraft` and the other draft methods prepare one; `plans.createExperiment`, `plans.makeExperimentCurrent`, `plans.archiveExperiment` and the other experiment methods sell a version through its own code; `plans.createMove`, `plans.cancelMove` and the other move methods move subscribers to a newer version; `plans.listSubscribersNeedingAChange` and `plans.keepSubscriberOnVersion` handle the subscribers that do not fit it.
  - `subscriptions.changeVersion` moves one subscription to a newer version of its plan, now or at the end of the period, and `subscriptions.revokeScheduledVersionChange` cancels a pending move. Subscriptions return `planVersion` and `scheduledVersionChange`.
  - `subscriptions.create` accepts `planVersionId`, and `planCode` as `<plan code>:<experiment code>` to sell an experiment. `subscriptions.list` filters by `planVersionId`.
  - Plans return `countries`. `addons.create`, `addons.update`, `creditPacks.create` and `creditPacks.update` accept `planIds`, and add-ons and credit packs return them. `subscriptions.previewChange` returns `deactivatedAddons`.
  - New webhook events `subscription.version_changed` and `subscription.version_change_canceled`.
  - New errors `plan_version_not_found`, `plan_experiment_not_found`, `subscribers_do_not_fit`, `version_not_newer`, `addon_unavailable` and `credit_pack_unavailable`.

  The CLI adds the matching commands and flags, such as `commet plans list-versions`, `commet plans create-move`, `commet subscriptions change-version` and `--plan-version-id`, and `commet push` notes that existing subscriptions stay on their plan version. `@commet/next` adds the `onSubscriptionVersionChanged` and `onSubscriptionVersionChangeCanceled` handlers. The bundled documentation and webhook descriptions match the current contract.

## 1.5.0

### Minor Changes

- 37940dd: Sync the Node SDK, the CLI and the Next.js webhooks with the current API `2026-08-27` contract:

  - Subscriptions on a balance plan split their balance in two parts: `balance.plan` (spent first, replaced or rolled over at each reset) and `balance.purchased` (top-ups and manual adjustments, kept until the subscription ends), with `balance.total`. Credits subscriptions add `credits.plan` and `credits.total`. `remaining` keeps its meaning.
  - `plans.create` and `plans.update` accept `unusedPlanBalance` (expire or roll over up to `maxPlanBalance`) and `planBalanceLimit` (the most plan balance spent per day or week), and `plans.update` accepts `blockOnExhaustion` to turn overage on or off. Plan responses include both settings.
  - `subscriptions.updateAutoTopUp` accepts `amount` for balance plans, and `subscriptions.getAutoTopUp` returns it, so balance subscriptions top up automatically; the `amount_below_minimum` failure reason is new.
  - Usage checks, usage events and `customer.state_changed` add the plan balance limit window and the `planBalance`, `purchasedBalance` and `totalBalance` parts.
  - New webhook events `balance.granted`, `balance.expired` and `payment_method.detached`.
  - `customers.create` and `customers.update` accept `businessTaxId`, and customers return it.
  - `subscriptions.create` accepts `paymentMethodTypes` to limit the payment methods its initial checkout offers.

  The CLI adds the matching flags, such as `--unused-plan-balance`, `--plan-balance-limit`, `--block-on-exhaustion`, `--amount`, `--business-tax-id` and `--payment-method-types`. `@commet/next` adds the `onBalanceGranted`, `onBalanceExpired` and `onPaymentMethodDetached` handlers. The bundled documentation and webhook descriptions match the current contract.

## 1.4.1

### Patch Changes

- 02a73c1: Support the `semiannual` billing interval: plan prices, subscriptions, plan changes, promo codes, offer phase durations and `commet.config.ts` prices accept it, and the bundled documentation describes it. `PricingMarkdown` labels it `/6 mo`.

## 1.4.0

### Minor Changes

- e5d6816: Update the Node SDK and CLI to API `2026-08-27`, preserving existing methods and request parameters while adding:

  - `subscriptions.pause`, `updatePause`, `revokePause`, and `resume`, with pause summaries and typed lifecycle webhooks.
  - `paymentContext` on payments, transactions, and applicable webhooks, including the charge reason, payment link, and recovery context.
  - Nullable `paymentMethod` and `subPaymentMethod` on transactions and applicable webhooks.
  - Restricted API key authentication (`rk_`) and typed permission grants when creating keys.
  - Current installed API, webhook, error, and product documentation.
  - CLI support for `null` in nullable numeric options, including `--duration-days null` for indefinite pauses.

  The default API pin now exposes `paused` subscription status and `resume` invoice type. Integrations that exhaustively handle these values should include the new cases. Existing explicit API overrides and webhook endpoint pins are preserved.

  The Next.js webhook handler now routes the six pause/resume events to their named callbacks.

## 1.3.0

### Minor Changes

- 005d7ea: Expose active Plan Grant access on subscriptions and features, add typed lifecycle webhook payloads for created, updated, expired, and revoked grants, and route those events through the matching Next.js webhook callbacks.

## 1.2.0

### Minor Changes

- 36f8771: Ship the complete generated API surface, including customer plan grants, the complete serialized documentation, actionable SDK errors, generated CLI resources, agent setup, and local compatibility diagnostics.

## 1.1.10

### Patch Changes

- Updated dependencies [2c6b019]
  - @commet/node@9.0.0

## 1.1.9

### Patch Changes

- Updated dependencies [d2010c1]
  - @commet/node@8.0.1

## 1.1.8

### Patch Changes

- Updated dependencies [870bc39]
  - @commet/node@8.0.0

## 1.1.7

### Patch Changes

- Updated dependencies
  - @commet/node@7.10.0

## 1.1.6

### Patch Changes

- Updated dependencies [fe7d709]
  - @commet/node@7.9.0

## 1.1.5

### Patch Changes

- Updated dependencies [71b4c21]
  - @commet/node@7.8.0

## 1.1.4

### Patch Changes

- Updated dependencies [08e8ac1]
  - @commet/node@7.7.0

## 1.1.3

### Patch Changes

- Updated dependencies [6202ef0]
  - @commet/node@7.6.0

## 1.1.2

### Patch Changes

- Updated dependencies [a1bb118]
  - @commet/node@7.5.0

## 1.1.1

### Patch Changes

- Updated dependencies [2ad982a]
  - @commet/node@7.4.0

## 1.1.0

### Minor Changes

- e15c85c: Add named webhook callbacks for the full typed Commet webhook catalog and return non-2xx responses when handlers fail so failed deliveries can be retried.

## 1.0.11

### Patch Changes

- Updated dependencies [00e5e6b]
  - @commet/node@7.3.0

## 1.0.10

### Patch Changes

- Updated dependencies [bb5f27e]
  - @commet/node@7.2.0

## 1.0.9

### Patch Changes

- Updated dependencies [9cbc23f]
  - @commet/node@7.1.0

## 1.0.8

### Patch Changes

- Updated dependencies [14fddc3]
  - @commet/node@7.0.0

## 1.0.7

### Patch Changes

- 3d75493: Adapt `PricingMarkdown` to the regenerated `@commet/node` models: nested `overage` object on plan features and optional `features` / `prices` on `Plan`.
- Updated dependencies [3d75493]
- Updated dependencies [3bbdf3e]
  - @commet/node@6.0.0

## 1.0.6

### Patch Changes

- Updated dependencies [de7f9e8]
  - @commet/node@5.5.1

## 1.0.5

### Patch Changes

- Updated dependencies [f17426a]
  - @commet/node@5.5.0

## 1.0.4

### Patch Changes

- Updated dependencies [c701f18]
  - @commet/node@5.4.0

## 1.0.3

### Patch Changes

- Updated dependencies [326ff6c]
  - @commet/node@5.3.0

## 1.0.2

### Patch Changes

- Updated dependencies [d8c151a]
  - @commet/node@5.2.0

## 1.0.1

### Patch Changes

- Updated dependencies [5149270]
- Updated dependencies [5b172c0]
  - @commet/node@5.1.0

## 1.0.0

### Major Changes

- 7b62b9c: Pin API version to 2026-05-25 with breaking type changes.

  **Breaking changes:**

  - Remove `externalId` from `Customer` response type and all request params — use `customerId` on resources, `id` on customer create
  - Remove `seatType` from `SeatEvent` — use `featureCode`
  - Remove `CustomerContext` — all methods now take `customerId` as a direct param
  - Remove `features.check()` — use `canUse()` instead
  - Rename `subscriptions.get()` to `getActive()`
  - Remove envelope fields (`object`, `livemode`) from response types for 2026-05-25 clients
  - Remove `provider`, `providerFee`, `commetFee`, `orgNetAmount` from `TransactionListItem`
  - Remove `providerChargeId`, `providerPaymentIntentId`, `providerNetAmount`, `presentmentAmount` from `TransactionDetail`
  - `seats.add()` and `seats.remove()` — `count` is now optional, defaults to 1

  **New resources:**

  - `apiKeys` — list, create, delete
  - `invoices` — list, get, createAdjustment, getDownloadUrl, send, updateStatus
  - `transactions` — list, get, refund, retry
  - `promoCodes` — list, get, create, update
  - `planGroups` — list, get, create, update, delete, addPlan, removePlan, reorderPlans

  **New methods on existing resources:**

  - `subscriptions` — list, previewChange, activateAddon, deactivateAddon, adjustBalance, topupBalance, purchaseCredits
  - `plans` — full admin CRUD (create, update, delete, features, prices, visibility, regional pricing)
  - `features` — create, update, delete
  - `addons` — list, get, create, update, delete
  - `creditPacks` — create, update, delete
  - `webhooks` — list, create, delete, test

  **HTTP client improvements:**

  - Idempotency keys auto-generated for POST/PUT/PATCH when retries > 0
  - Enhanced error parsing with `type`, `param`, `doc_url` fields
  - Debug mode via `debug: true` constructor option

### Patch Changes

- Updated dependencies [7b62b9c]
  - @commet/node@5.0.0

## 0.6.0

### Minor Changes

- 370bb66: feat: add missing SDK methods and webhook handlers

  @commet/node:

  - Add `subscriptions.changePlan()` for upgrading/downgrading plans
  - Add `usage.check()` for verifying quota before consuming
  - Add `addons.getActive()` for fetching active addons
  - Export `ChangePlanParams`, `ChangePlanResult`, `UncancelParams`, `CheckUsageParams`, `UsageCheckResult`, `ActiveAddon`, `GetActiveAddonsParams` types

  @commet/next:

  - Add `onSubscriptionPlanChanged` webhook handler
  - Add `onPaymentReceived` webhook handler
  - Add `onPaymentFailed` webhook handler
  - Add `onInvoiceCreated` webhook handler

### Patch Changes

- Updated dependencies [370bb66]
  - @commet/node@4.6.0

## 0.5.7

### Patch Changes

- Updated dependencies [dcdc94a]
  - @commet/node@4.5.0

## 0.5.6

### Patch Changes

- Updated dependencies [bdcd4ef]
  - @commet/node@4.4.1

## 0.5.5

### Patch Changes

- Updated dependencies [1535b32]
  - @commet/node@4.4.0

## 0.5.4

### Patch Changes

- c3cf2d8: Rename feature type enum value from `metered` to `usage` to disambiguate from the plan consumption model.

  Feature types are now `boolean | usage | seats`. The consumption model `metered` is unchanged.

- Updated dependencies [c3cf2d8]
  - @commet/node@4.3.0

## 0.5.3

### Patch Changes

- Updated dependencies [d559237]
  - @commet/node@4.2.0

## 0.5.2

### Patch Changes

- a9bf1cf: Add `one_time` to `BillingInterval` type for lifetime/one-time payment plans
- Updated dependencies [a9bf1cf]
  - @commet/node@4.1.0

## 0.5.1

### Patch Changes

- Updated dependencies [40158ef]
  - @commet/node@4.0.0

## 0.5.0

### Minor Changes

- da80a74: Add integration registry to telemetry headers

  - `@commet/node` exports `registerIntegration(name, version)` and includes an `integrations` array in the `commet-client-info` header
  - `@commet/next`, `@commet/ai-sdk`, and `@commet/better-auth` auto-register on import
  - Server sees which integration packages are in use per request (e.g. `["@commet/next@0.4.2", "@commet/better-auth@3.0.0"]`)
  - Integration versions injected at build time via tsup — no manual tracking

### Patch Changes

- Updated dependencies [da80a74]
  - @commet/node@3.2.0

## 0.4.2

### Patch Changes

- Updated dependencies [f068bec]
  - @commet/node@3.1.0

## 0.4.1

### Patch Changes

- Updated dependencies [184be03]
- Updated dependencies [ed6315a]
  - @commet/node@3.0.0

## 0.4.0

### Minor Changes

- 01f32b4: Unify auth between sandbox and production. A single login now gives access to both live and sandbox organizations.

  **@commet/node (breaking):** Removed the `environment` option from `CommetConfig`. Also removed `isSandbox()`, `isProduction()`, `getEnvironment()`, and the `Environment` type. If you were passing `environment: "production"`, just drop the line.

  ```diff
  const commet = new Commet({
    apiKey: process.env.COMMET_API_KEY,
  -  environment: "production",
  });
  ```

  **commet (CLI):**

  - `commet login` no longer prompts for environment — a single token grants access to every org the user can see.
  - `commet link` / `commet switch` now list both live and sandbox orgs together, showing the mode next to each.
  - `commet create` filters to sandbox orgs automatically (the API still enforces sandbox-only for templates).
  - `.commet/config.json` now persists `mode: "live" | "sandbox"` alongside the org; `whoami` and `info` surface it.

  **@commet/next:** Removed the `environment` option from `CustomerPortal` route handler config.

  **@commet/better-auth:** Docs-only update to reflect the simpler `Commet` constructor shape.

### Patch Changes

- Updated dependencies [01f32b4]
  - @commet/node@2.0.0

## 0.3.8

### Patch Changes

- Updated dependencies [803dfef]
  - @commet/node@1.10.1

## 0.3.7

### Patch Changes

- Updated dependencies [37ded39]
  - @commet/node@1.10.0

## 0.3.6

### Patch Changes

- Updated dependencies [06d0041]
  - @commet/node@1.9.0

## 0.3.5

### Patch Changes

- 567b519: Update Next.js dev dependency from 16.2.1 to 16.2.3

## 0.3.4

### Patch Changes

- 4c30dbc: Fix build errors: use customerId consistently across all SDK packages and add better-call as dependency to resolve DTS generation
- Updated dependencies [13e0953]
- Updated dependencies [0b1877d]
  - @commet/node@1.8.0

## 0.3.3

### Patch Changes

- d7f25e1: Improve README documentation across all packages. Add getting started guides, intro descriptions, and consistent header with badges so developers can understand and start using each package directly from the README.
- Updated dependencies [d7f25e1]
  - @commet/node@1.7.1

## 0.3.2

### Patch Changes

- b0b4dea: Fix documentation links in READMEs to point to commet.co/docs.
- Updated dependencies [b0b4dea]
  - @commet/node@1.7.0

## 0.3.1

### Patch Changes

- a6feeef: fix: skip empty usage columns in PricingMarkdown when no plan has data for a feature

## 0.3.0

### Minor Changes

- 8317ff5: feat: add PricingMarkdown handler for generating pricing pages as markdown

  New `PricingMarkdown` route handler that fetches plans from the Commet API and returns a Resend-style markdown document with pricing tables, usage limits, overage rates, features, and credit packs.

  Also adds `unitName` to `PlanFeature` type for human-readable unit labels in the output.

### Patch Changes

- Updated dependencies [8317ff5]
  - @commet/node@1.6.2

## 0.2.15

### Patch Changes

- 8231f94: Update SDK to handle normalized API response shapes. Error responses now use `code` instead of `error` field. Validation errors use `details` array instead of `errors` object. Success responses no longer include `message` field.
- Updated dependencies [8231f94]
  - @commet/node@1.6.1

## 0.2.14

### Patch Changes

- Updated dependencies [9ab31e6]
  - @commet/node@1.6.0

## 0.2.13

### Patch Changes

- 25481d9: Update next devDependency to 16.1.6 to fix security vulnerabilities (HTTP request deserialization DoS, PPR memory consumption, Image Optimizer DoS)

## 0.2.12

### Patch Changes

- Updated dependencies [6ddf08e]
  - @commet/node@1.5.0

## 0.2.11

### Patch Changes

- Updated dependencies [1a5a14c]
  - @commet/node@1.4.3

## 0.2.10

### Patch Changes

- Updated dependencies [4452a24]
  - @commet/node@1.4.2

## 0.2.9

### Patch Changes

- Updated dependencies [09fe25f]
  - @commet/node@1.4.1

## 0.2.8

### Patch Changes

- Updated dependencies [1e0577a]
  - @commet/node@1.4.0

## 0.2.7

### Patch Changes

- Updated dependencies [3adc517]
  - @commet/node@1.3.0

## 0.2.6

### Patch Changes

- Updated dependencies [c78acc6]
  - @commet/node@1.2.0

## 0.2.5

### Patch Changes

- 6a9d52b: Update Next.js dev dependency from 16.0.3 to 16.0.10

## 0.2.4

### Patch Changes

- Updated dependencies [c505d8f]
  - @commet/node@1.1.1

## 0.2.3

### Patch Changes

- Updated dependencies [d655a3d]
  - @commet/node@1.1.0

## 0.2.2

### Patch Changes

- Updated dependencies [1f619fe]
  - @commet/node@1.0.1

## 0.2.1

### Patch Changes

- Updated dependencies [b9b0b31]
  - @commet/node@1.0.0

## 0.2.0

### Minor Changes

- 1ccbb54: Add CustomerPortal adapter for Next.js

  New CustomerPortal helper creates route handlers for customer portal access with a single function call. Eliminates boilerplate for portal session creation and redirects.

## 0.1.1

### Patch Changes

- Updated dependencies [bb2e7b2]
  - @commet/node@0.11.0

## 0.1.0

### Initial Release

- Declarative webhook handler for Next.js
- Type-safe event handlers with autocomplete
- Automatic signature verification
- Zero boilerplate webhook integration
- Support for all Commet webhook events:
  - `subscription.activated`
  - `subscription.canceled`
  - `subscription.created`
  - `subscription.updated`
