# @commet/node

## 9.21.0

### Minor Changes

- 29f1d03: Sync the Node SDK and the CLI with the current API `2026-08-27` contract, where a plan change can choose when it applies and move a customer to any paid plan.

  - `subscriptions.changePlan` and `subscriptions.previewChange` accept `effective` (`"now"` or `"period_end"`) on a change between paid plans. With it, the new plan can be any paid plan of the organization, inside or outside the subscription's plan group. Without it, the plan group's order and the billing interval decide as before.
  - `PreviewChange` returns `currentPlanOverage` and `newPlanExtraSeats` when `effective` is `"now"`, and `estimatedTotal` includes them.
  - `offers.update` returns `409 offer_terms_locked` when it changes the phases, prices or durations of an Offer that a checkout or subscription already used.
  - `subscriptions.cancel` with `immediate: true` also ends a subscription already scheduled to cancel.
  - CLI: `--effective <effective>` on `commet subscriptions change-plan` and `commet subscriptions preview-change`.

  The bundled documentation matches the current contract and guides.

## 9.20.0

### Minor Changes

- 887c43e: Sync the Node SDK and the CLI with the current API `2026-08-27` contract, where a change from a free plan to a paid plan can carry trial days and a deleted customer's `externalId` creates a new customer.

  - `subscriptions.changePlan` and `subscriptions.previewChange` accept `customTrialDays` (0 to 730) on a change from a free plan to a paid plan. It replaces the price's trial; when that trial needs a payment method, the response's `checkoutUrl` saves one with nothing charged and the trial starts then.
  - `customers.create` and `customers.createBatch` with the `externalId` of a deleted customer create a new customer. The `customer_deleted` error code is retired.
  - CLI: `--custom-trial-days <number>` on `commet subscriptions change-plan` and `commet subscriptions preview-change`.

  The bundled documentation matches the current contract and guides.

## 9.19.0

### Minor Changes

- 91bae77: Sync the Node SDK, the CLI and `@commet/next` with the current API `2026-08-27` contract, where a running trial can be extended and `payout.available` is retired.

  - New `subscriptions.extendTrial({ id, trialEndsAt })` moves the end of a running trial to a later date, at most 730 days from now. Nothing is charged until the new date.
  - New webhook event: `trial.extended`, with `previousTrialEndsAt` and `trialEndsAt`.
  - The `payout.available` webhook event is removed, with `PayoutAvailableData`. It was never sent.
  - CLI: `commet subscriptions extend-trial --id <id> --trial-ends-at <date>`.
  - `@commet/next`: the `onTrialExtended` handler; `onPayoutAvailable` is removed.

  The bundled documentation matches the current contract and guides, including the request limits the API enforces: plan codes up to 100 characters, feature codes up to 50, credit amounts up to 2,147,483,647, pauses up to 36,500 days, exchange rates with at most two decimals, non-negative `includedCredits` and `includedBalance`, and Offer amounts in a supported currency.

## 9.18.0

### Minor Changes

- 836378a: Sync the Node SDK and the CLI with the current API `2026-08-27` contract, where Markets and price variants are retired.

  - `markets.get`, `markets.list`, `markets.create`, `markets.update` and `markets.delete` are deprecated: `list` returns an empty list, `get` returns 404, and `create`, `update` and `delete` send no body and return 410. `CreateMarketParams` is removed.
  - `marketPrices` and `inheritsFromPriceId` on `plans.addPrice` and `plans.updatePrice` are deprecated. Plan prices return `inheritsFromPriceId: null` and an empty `marketPrices`.
  - CLI: the `commet markets` commands are deprecated and no longer take flags.

  The bundled documentation matches the current contract and guides.

## 9.17.0

### Minor Changes

- 036b094: Sync the Node SDK, the CLI and `@commet/next` with the current API `2026-08-27` contract, where purchased credits and loaded balance can expire a number of months after each purchase.

  - `plans.create`, `plans.update` and `plans.updateDraft` (`rules.purchaseExpiry`) accept `purchaseExpiry: { count, interval: "month" }`, from 1 to 120 months, or `null` so purchases never expire. `Plan` returns `purchaseExpiry`.
  - `Subscription` returns `credits.nextExpiration` and `balance.nextExpiration`: the purchased amount that expires next and its `expiresAt`, or `null` when nothing purchased has an expiry date.
  - New webhook events: `credits.purchase_expired` and `balance.purchase_expired`.
  - CLI: `--purchase-expiry` on `commet plans create` and `commet plans update`.
  - `@commet/next`: the `onCreditsPurchaseExpired` and `onBalancePurchaseExpired` handlers.

  The bundled documentation matches the current contract and guides.

## 9.16.0

### Minor Changes

- 5b0c900: Sync the Node SDK, the CLI and `@commet/next` with the current API `2026-08-27` contract, which retires credit packs. Customers buy credits by quantity at the plan's price per credit with `subscriptions.purchaseCredits({ id, quantity })`.

  - `creditPacks.list`, `creditPacks.create`, `creditPacks.update` and `creditPacks.delete` are deprecated. `list` always returns an empty list. `create`, `update` and `delete` no longer take pack fields, return `void`, and the API answers them with `410 endpoint_deprecated`.
  - Removed types: `CreditPack` and `CreateCreditPackParams`. `UpdateCreditPackParams` keeps only `id`. Code that passes pack fields to these methods no longer compiles; those calls already fail at the API.
  - `subscriptions.purchaseCredits` with `creditPackId` is rejected with `credit_pack_not_found` and charges nothing: send `quantity`. The `credit_pack_unavailable` error no longer exists.
  - Plans return an empty `creditPacks` list for every country, `plans.updateDraft` only accepts an empty `creditPackPrices`, and the `credits.purchased` webhook's `creditPackName` reads `Credit purchase`.
  - CLI: `commet credit-packs create` and `commet credit-packs update` no longer take pack flags.
  - `@commet/next`: the `includeCreditPacks` option of `PricingMarkdown` is deprecated and does nothing. The pricing page no longer calls the credit packs endpoint or renders a credit packs section.

  The bundled documentation matches the current contract and guides.

## 9.15.0

### Minor Changes

- 7667cf4: Sync the Node SDK and the CLI with the current API `2026-08-27` contract:

  - `usage.check` and `featureAccess.get` answer for Commet when it does not answer: after the SDK's retries, a 5xx, a timeout or a network error returns `UsageCheckFallback` or `FeatureAccessFallback`, with `allowed: true` and `fallback: true` plus the feature code (and the quantity) you sent, instead of throwing. A 4xx still throws. Their return types are now `UsageCheck | UsageCheckFallback` and `FeatureAccess | FeatureAccessFallback`, so code that reads fields such as `type`, `consumptionModel` or `usage` checks `"fallback" in result` first.
  - `plans.updateDraft` accepts volume prices: `creditPurchaseTiers` for credit purchases and `topUpTiers` for balance top-ups.
  - `subscriptions.create` accepts `nequi` in `paymentMethodTypes`, and transactions can return it as `paymentMethod`.
  - A usage check on an unlimited metered feature returns `remaining: null`.
  - New error `service_unavailable` (503 with `Retry-After`) while Commet cannot reach its database; the SDK retries it like other 503s.

  The bundled documentation matches the current contract.

### Patch Changes

- da6cd4f: `commet push` and `commet pull` now show plan prices correctly in the diff. Plan prices are in the currency's minor unit (cents for USD), but the diff divided them by 10000, so a $49 plan showed as "$0.49". The `defineConfig` JSDoc now says `PriceDef.amount` is in minor units (`4900` = $49.00), which is what `commet push` sends, and documents `overage.unitPrice` as rate scale (`10000` = $1.00).

  `commet create` can now scaffold the `quota` and `webhooks` templates.

- cdaf7ff: Webhook payloads now type `id`, the stable event id (`whev_…`) that Commet sends on every delivery and keeps across retries. Deduplicate on `payload.id`, which is also sent as the `X-Commet-Event-Id` header.

  `UsageCheck.remaining` for metered features is now `number | null`, matching the API: it is `null` when `unlimited` is true. Code that does arithmetic on it should check `unlimited` or handle `null` first.

- d14b33e: README corrections only, no code changes:

  - `@commet/next`: plan changes fire `subscription.plan_changed` (`onSubscriptionPlanChanged`), not `onSubscriptionUpdated`.
  - `@commet/node`: the quick start uses one feature code and the created customer's ID, and `apiKey: process.env.COMMET_API_KEY!` compiles under strict TypeScript.
  - `@commet/node` and `commet`: `commet pull` writes `commet.config.ts`. It does not generate types, so the READMEs no longer promise autocomplete for plan and feature codes.
  - `commet`: the command list now includes `create`, `agents`, `doctor` and the API resource command groups.

## 9.14.0

### Minor Changes

- eb039f5: Point the SDK at another Commet host with the `baseUrl` option or the `COMMET_BASE_URL` environment variable (the option wins; production is the default).

## 9.13.0

### Minor Changes

- ec431d5: Sync the Node SDK and the CLI with the current API `2026-08-27` contract:

  - Every request takes one flat object. Field descriptions say which fields are required together or cannot be combined, and the API rejects an invalid combination with a message that names the fields. `portal.getUrl` and `testClock.advance` take their parameters as an optional object; the API still requires `email` or `customerId`, and `advanceDays` or `frozenTime`.
  - Wherever a plan or feature ID is accepted (`planId`, `planIds`, `featureId`), its code works too. `promoCodes.get` also accepts the code customers enter, in any letter case.
  - `subscriptions.changePlan` and `subscriptions.previewChange` accept `planCode` (a plan code, or `<plan code>:<experiment code>` for a running experiment's latest version) and `planVersionId`.
  - Offers accept and return `planIds` and `billingInterval` to limit the plans and billing interval they apply to.
  - `subscriptions.list` accepts `limit` and `cursor`.
  - The `subscription.plan_changed` and `subscription.plan_change_scheduled` webhook payloads carry `cancelReason`.
  - `subscriptions.purchaseCredits`, `subscriptions.topupBalance` and `subscriptions.activateAddon` also return `requires_checkout` when `successUrl` was sent and the saved payment method was declined.

  The CLI adds the matching `--plan-code`, `--plan-version-id`, `--plan-ids`, `--billing-interval`, `--limit` and `--cursor` flags, and leaves field combination checks to the API. The bundled documentation matches the current contract.

## 9.12.0

### Minor Changes

- 6ba8d69: Sync the Node SDK and the CLI with the current API `2026-08-27` contract:

  - `subscriptions.purchaseCredits`, `subscriptions.topupBalance` and `subscriptions.activateAddon` accept `successUrl`. When the subscription has no saved payment method, they return the status `requires_checkout` with a `checkoutUrl` where the customer pays and saves the method in one step.
  - `subscriptions.changePlan` can return the outcome `processing` while its charge is being confirmed.
  - Payment methods include `apple_pay` and `link`.

  The CLI adds the matching `--success-url` flags. The bundled documentation matches the current contract.

## 9.11.0

### Minor Changes

- 370a86f: Sync the Node SDK and the CLI with the current API `2026-08-27` contract:

  - Plans can give unlimited plan credits or plan balance. `plans.create` and `plans.update` accept `unlimitedPlanCredits` and `unlimitedPlanBalance`, draft rules accept them too, and plans return them. Subscriptions, usage checks, usage events and feature access return `unlimited`, and omit the plan and total amounts when it is true.
  - Credit purchases, balance top-ups and add-on activations return a `status`: `processing` when the payment method confirms later, and the credits, balance or add-on arrive once it is confirmed.
  - Transactions return `amountRefunded`, and `transactions.refund` accepts `amount` for a partial refund.
  - A version move can charge a subscriber in USD: `subscriptions.changeVersion`, `plans.createMove`, `plans.publishDraft` and `plans.archiveExperiment` accept `currency`, and the scheduled version change returns it. New errors `currency_held_by_payment_method`, `currency_held_by_customer_credit`, `currency_held_by_balance_plan`, `currency_held_by_fixed_amount_discount`, `currency_held_by_prepaid_period` and `currency_held_by_scheduled_pause`.
  - `customers.createBatch` accepts `businessTaxId` for each customer.
  - `invoices.updateStatus` is deprecated and no longer takes a status: the API no longer changes the invoice, which is paid when its charge settles.

  The CLI adds the matching flags, such as `--unlimited-plan-credits`, `--unlimited-plan-balance` and `--amount` on `commet transactions refund`. The bundled documentation matches the current contract.

## 9.10.0

### Minor Changes

- ea3a487: Sync the Node SDK, the CLI and the Next.js webhooks with the current API `2026-08-27` contract, which adds plan versions:

  - Plans have versions. Editing a plan publishes a new version, and existing subscriptions stay on theirs until moved. `plans.listVersions`, `plans.getVersion`, `plans.compareVersions` and `plans.createVersion` read and publish versions; `plans.createDraft`, `plans.updateDraft`, `plans.publishDraft` and the other draft methods prepare one; `plans.createExperiment`, `plans.makeExperimentCurrent`, `plans.archiveExperiment` and the other experiment methods sell a version through its own code; `plans.createMove`, `plans.cancelMove` and the other move methods move subscribers to a newer version; `plans.listSubscribersNeedingAChange` and `plans.keepSubscriberOnVersion` handle the subscribers that do not fit it.
  - `subscriptions.changeVersion` moves one subscription to a newer version of its plan, now or at the end of the period, and `subscriptions.revokeScheduledVersionChange` cancels a pending move. Subscriptions return `planVersion` and `scheduledVersionChange`.
  - `subscriptions.create` accepts `planVersionId`, and `planCode` as `<plan code>:<experiment code>` to sell an experiment. `subscriptions.list` filters by `planVersionId`.
  - Plans return `countries`. `addons.create`, `addons.update`, `creditPacks.create` and `creditPacks.update` accept `planIds`, and add-ons and credit packs return them. `subscriptions.previewChange` returns `deactivatedAddons`.
  - New webhook events `subscription.version_changed` and `subscription.version_change_canceled`.
  - New errors `plan_version_not_found`, `plan_experiment_not_found`, `subscribers_do_not_fit`, `version_not_newer`, `addon_unavailable` and `credit_pack_unavailable`.

  The CLI adds the matching commands and flags, such as `commet plans list-versions`, `commet plans create-move`, `commet subscriptions change-version` and `--plan-version-id`, and `commet push` notes that existing subscriptions stay on their plan version. `@commet/next` adds the `onSubscriptionVersionChanged` and `onSubscriptionVersionChangeCanceled` handlers. The bundled documentation and webhook descriptions match the current contract.

## 9.9.0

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

## 9.8.0

### Minor Changes

- 58a7628: Sync the Node SDK and CLI with the current API `2026-08-27` contract:

  - `subscriptions.purchaseCredits` buys a chosen `quantity` of credits at the plan's price, besides a `creditPackId`.
  - `subscriptions.getAutoTopUp` and `subscriptions.updateAutoTopUp` read and configure automatic credit purchases.
  - `subscriptions.changePlan` and `subscriptions.previewChange` accept `promoCode`, as an alternative to `offerId`.
  - `subscriptions.revokeScheduledPlanChange` keeps a subscription on its current plan by revoking the change scheduled for the end of the period.
  - `customers.create` and `customers.createBatch` accept `planGroupId`, so a customer starts on that plan group's starting plan.
  - `plans.create` and `plans.update` accept `unusedPlanCredits`, `planCreditLimit` and `isDefault`, and plan prices accept `trialRequiresPaymentMethod`.
  - `promoCodes.create` and `promoCodes.update` accept `firstPurchaseOnly`.
  - `subscriptions.create` accepts `customTrialDays` and `skipTrial` together with `offerId`.
  - Responses add `hasPaymentMethod` on subscriptions, `managedBy` on Offers and promo codes, `firstPurchaseOnly` on promo codes, the unused plan credit and plan credit limit settings on plans, the plan credit limit window on usage checks and events, and `trialRequiresPaymentMethod` on plan prices.
  - Creating or updating an Offer no longer accepts a `free_trial` phase, which the API already rejects; trials belong to plan prices.

  The CLI adds `subscriptions get-auto-top-up`, `subscriptions update-auto-top-up` and `subscriptions revoke-scheduled-plan-change`, and the matching flags such as `--quantity`, `--promo-code`, `--plan-group-id`, `--first-purchase-only` and `--trial-requires-payment-method`. The bundled documentation and webhook descriptions match the current contract.

## 9.7.0

### Minor Changes

- 530a3f5: Support paying billing periods in advance: `subscriptions.createPrepaidPeriodsCheckout`, the `prepaidPeriods` and `cancelAtPeriodEnd` parameters of `subscriptions.create`, and the `prepayment`, `prepaid_period`, `google_pay` and `smartpix` enum values. The CLI adds `subscriptions create-prepaid-periods-checkout` and the `--prepaid-periods` and `--cancel-at-period-end` flags, and the bundled documentation includes Pay in Advance.

## 9.6.0

### Minor Changes

- 02a73c1: Support the `semiannual` billing interval: plan prices, subscriptions, plan changes, promo codes, offer phase durations and `commet.config.ts` prices accept it, and the bundled documentation describes it. `PricingMarkdown` labels it `/6 mo`.

## 9.5.0

### Minor Changes

- ba183a4: Refresh the bundled documentation from commet.co/docs, include the webhooks contract, and sync two operation descriptions with the current API contract.

## 9.4.0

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

## 9.3.0

### Minor Changes

- cd66974: Regenerate the Node SDK and CLI from the current API contract, including GBP currency support, active-subscription Offer behavior, and the latest canonical installed documentation.

## 9.2.0

### Minor Changes

- 005d7ea: Expose active Plan Grant access on subscriptions and features, add typed lifecycle webhook payloads for created, updated, expired, and revoked grants, and route those events through the matching Next.js webhook callbacks.

## 9.1.1

### Patch Changes

- 1c9d0d3: Align the Plan Grant contract with temporary Feature Access overlays.

  A Plan Grant expands an active subscription's feature access using a higher plan in the same plan group. It does not change the base plan, price, billing interval, invoices, or seats.

  - `customers.createPlanGrant` takes `subscriptionId` instead of `billingInterval`.
  - `PlanGrant` exposes `basePlanId` and `planReleaseId` instead of `planPriceId` and `billingInterval`.
  - The `plan_grant` invoice line type is removed.
  - CLI: `commet customers create-plan-grant` takes `--subscription-id` instead of `--billing-interval`.

## 9.1.0

### Minor Changes

- 36f8771: Ship the complete generated API surface, including customer plan grants, the complete serialized documentation, actionable SDK errors, generated CLI resources, agent setup, and local compatibility diagnostics.

## 9.0.0

### Major Changes

- 2c6b019: Align the Node SDK and CLI with API `2026-07-31`: replace pricing Market Groups with top-level Markets, make Offers independent from purposes and plan-price associations, and expose target-aware Offer Applications on subscriptions.

## 8.0.1

### Patch Changes

- d2010c1: Document Offers, reusable pricing Market Groups, selectable price variants, and the current plan-change behavior in the Node SDK.

## 8.0.0

### Major Changes

- 870bc39: Release the Node SDK v8 API with direct resource responses, explicit list pagination, Promotional Offers, usage operations, typed webhooks, and selectable market pricing.

  ### New APIs

  - Add `commet.pricing.createMarketGroup()`, `listMarketGroups()`, `getMarketGroup()`, `updateMarketGroup()`, and `deleteMarketGroup()` for reusable country groups.
  - Extend `commet.plans.addPrice()` and `updatePrice()` with market prices, metadata, and selectable variants through `inheritsFromPriceId`.
  - Add `priceId` to subscription creation so integrations can select a specific base price or market variant.
  - Add `commet.offers`, `commet.usage.check()`, `commet.usage.track()`, `commet.usage.set()`, and webhook endpoint CRUD.
  - Add typed webhook event payloads, including the discriminated `boolean`, `usage`, `seats`, and `quota` feature snapshots in `customer.state_changed`.

  ### Migration from v7

  - Singular resource methods now return the resource directly instead of `{ success, data, error }`. List methods return the explicit `{ object, data, hasMore, nextCursor }` contract.
  - Replace `commet.featureAccess.canUse()` with `commet.usage.check()`.
  - Replace `commet.usage.trackEvent()` with `commet.usage.track()`.
  - Use `featureCode` instead of feature IDs or the legacy `feature` field in usage and entitlement requests.
  - Use `offerId` for Promotional Offer selection.
  - Narrow add-on creation by `consumptionModel`: metered add-ons require `includedUnits` and `overageRate`, credits require `creditCost`, and balance requires `overageRate`.
  - Read payout verification through the discriminated `outcome: "existing" | "created"` response instead of the legacy optional `alreadyExists` flag.
  - Consume the new list and detail models such as `CreditPackListItem`, `InvoiceListItem`, `SubscriptionSummary`, and `TransactionListItem`; legacy wire aliases are removed.
  - Read webhook feature state from its nested variant fields, such as `feature.consumption` for usage and `feature.usage` for seats or quota, instead of the legacy flat `WebhookFeatureAccess` shape.

  Next.js, AI SDK, Better Auth, CLI, and all examples are updated for the v8 surface.

## 7.10.0

### Minor Changes

- Add the `provider` option to subscription creation so callers can override payment routing.

## 7.9.0

### Minor Changes

- fe7d709: Add `provisioning.createClaimLink`, `usage.set`, promo-code billing intervals, subscription promo codes, USD regional pricing, checkout provider metadata, and test-clock dunning results.

  This release also synchronizes public response models with additive fields already returned by the current API. Existing SDK calls and request signatures remain compatible. Applications that manually construct `PromoCode` or `TestClockBilling` values should include `billingInterval` and `dunningRetried`/`dunningFailed` respectively.

## 7.8.0

### Minor Changes

- 71b4c21: Warn during local development when a newer `@commet/node` version is available.

## 7.7.0

### Minor Changes

- 08e8ac1: Pin the SDK to API version 2026-07-11.

  - `subscriptions.create` accepts `customTrialDays` to override the plan's trial length per subscription.
  - `Transaction.grossAmount` and `Transaction.subtotal` are now nullable: a failed non-USD charge never settled in USD, so no USD figure exists for it.
  - `Transaction.presentmentAmount` exposes the amount in the charge currency as presented to the customer, set for non-USD charges.

## 7.6.0

### Minor Changes

- 6202ef0: Add `provider` to the `subscription.activated` and `subscription.reactivated` webhook event payloads. `SubscriptionActivatedData.provider` is `PaymentProvider | null` (null when the subscription activated without a charge); `SubscriptionReactivatedData.provider` is always a `PaymentProvider`.

## 7.5.0

### Minor Changes

- a1bb118: Expose the payment provider on transactions and payment webhooks. `Transaction` now carries a `provider` field (`PaymentProvider`: `stripe` | `commet` | `dlocal`), and the `payment.received`, `payment.refunded`, `payment.disputed`, and `payment.dispute_resolved` webhook events include which provider routed the charge — useful for revenue attribution.

## 7.4.0

### Minor Changes

- 2ad982a: Typed webhook events generated from the OpenAPI contract. Webhook payload types (including the new `payment.retry_failed` event) now derive from the single source of truth, shared webhook types are exposed as regular models, and field nullability matches the wire. Regenerated to API version 2026-06-23.

## 7.3.0

### Minor Changes

- 00e5e6b: Add a typed catalog of all 56 subscribable webhook events. `webhooks.on(event, handler)` and `webhooks.process()` now deliver fully typed, per-event payload data (including nested fields), and every event name and `*Data` type is exported. `verifyAndParse()` keeps returning the wide `WebhookPayload` (no breaking change) — narrow it yourself, or use `on()` for automatic typing (Stripe-style).

## 7.2.0

### Minor Changes

- bb5f27e: Add the `payments` resource for one-time payments and payment links (`create`, `charge`, `get`, `list`, `cancel`), plus subscription recovery methods: `subscriptions.reactivate`, `subscriptions.createRecoveryLink`, and `subscriptions.updatePaymentMethod`.

## 7.1.0

### Minor Changes

- 9cbc23f: Rate-limited (429) requests now retry by waiting exactly the `Retry-After` duration reported by the server (capped at 30s) instead of blind exponential backoff. A 429 without a valid `Retry-After` header is no longer retried.

## 7.0.0

### Major Changes

- 14fddc3: **Breaking:** Features are now split into a catalog surface and a per-customer access surface, matching the flat REST API.

  - `features.list()` returns the organization's feature catalog (`Feature[]`) — every feature you have defined. It no longer takes a `customerId`.
  - `features.get({ code })` returns a single catalog definition (`Feature`) by code.
  - A customer's feature access moved to the new `featureAccess` resource:
    - `featureAccess.list({ customerId })` → `FeatureAccess[]` (everything the customer can use under their active subscription).
    - `featureAccess.get({ customerId, code })` → `FeatureLookup` (access details for one feature).
    - `featureAccess.canUse({ customerId, code })` → `FeatureLookup` (whether the customer can consume one more unit).
  - Active add-ons now require a `customerId`: `addons.listActive({ customerId })` → `ActiveAddon[]`.

  Migration:

  ```ts
  // Feature catalog (definitions)
  const { data: catalog } = await commet.features.list();
  const { data: feature } = await commet.features.get({ code: "api_calls" });

  // Customer feature access (what they can use)
  const { data: access } = await commet.featureAccess.list({ customerId });
  const { data: lookup } = await commet.featureAccess.get({
    customerId,
    code: "api_calls",
  });
  const { data: check } = await commet.featureAccess.canUse({
    customerId,
    code: "api_calls",
  });

  // Active add-ons now require a customer
  const { data: addons } = await commet.addons.listActive({ customerId });
  ```

## 6.0.0

### Major Changes

- 3d75493: Adds the Payouts and Test Clock APIs and two new lookup methods. Includes breaking changes to intro offers, customer email, and a few exported type names — migration below.

  **What's new**

  - **Payouts** — manage payouts to your bank account: `payouts.addBankAccount()` registers a destination account, `payouts.request()` moves available balance to it, and `payouts.completeVerification()` finishes bank verification.
  - **Test Clock** — simulate the passage of time in sandbox to exercise billing without waiting: `testClock.advance()` moves the clock forward, `testClock.processBilling()` runs whatever billing comes due, and `testClock.get()` reads the current clock.
  - **`subscriptions.get(id)`** — fetch a single subscription by ID, alongside the existing `subscriptions.getActive()`.
  - **`plans.setRegionalPricing()`** — set per-region pricing for a plan.

  **Breaking changes**

  - **Intro offers on `subscriptions.create()`** — the `customIntroOffer` parameter is now `introOffer`, a nested object `{ discountType, discountValue, durationCycles }`. The flat `introOfferEndsAt` / `introOfferDiscountType` / `introOfferDiscountValue` fields were removed from the subscription object; read intro-offer config from the plan price (`plan.prices[].introOffer`).
  - **Customer email** — `billingEmail` is now `email` on the customer create/update params and the customer object. Rename it in your calls.
  - **Exported type renames** — `CreateParams` / `UpdateParams` are now `CreateCustomerParams` / `UpdateCustomerParams`, and `CreateAddonParams` is a single interface instead of a union. Update your imports.
  - **`quota.add()` / `quota.remove()`** — `count` no longer defaults to `1`. Pass it explicitly.

### Minor Changes

- 3bbdf3e: Add `cancelAtPeriodEnd` to the `ActiveSubscription` object returned by `subscriptions.getActive()`. It is `true` when a subscription is scheduled to cancel at the end of the current period (a pending cancellation), and `false` otherwise.

## 5.5.1

### Patch Changes

- de7f9e8: Expose `currency` on `PreviewChangeResult` so plan-change previews report the currency their amounts are denominated in.

## 5.5.0

### Minor Changes

- f17426a: Expose enum union types for status/type fields (InvoiceStatus, InvoiceType, TransactionStatus, ConsumptionModel, etc.) that were previously typed as `string`, for better autocomplete and type-safety.

## 5.4.0

### Minor Changes

- c701f18: Add `customIntroOffer` to `subscriptions.create` to pre-apply a custom introductory offer (discountType, discountValue, durationCycles) when assigning a plan, overriding the plan's configured intro offer.

## 5.3.0

### Minor Changes

- 326ff6c: Add `successUrl` to `subscriptions.changePlan()`. When a free→paid plan change routes through checkout, the caller can now pass where to redirect after the payment completes.

## 5.2.0

### Minor Changes

- d8c151a: Add `quota` resource for durable balance tracking (the `quota` feature type). `quota.add`, `quota.set` and `quota.remove` mutate the balance; `quota.get` and `quota.getAll` read the current allowance (units held vs included in the plan, remaining, and whether overage is enabled). `quota` is now a recognized `FeatureType`, so `features.get` and `features.list` return access (current, included, overage and overage price) for quota features too.

  `QuotaAllowance` and `FeatureAccess` also expose `billedQuantity`: the period high-water-mark the customer is billed for (peak units reached, locked in until renewal even if usage drops). Use it instead of `current` to show the effective billed limit.

## 5.1.0

### Minor Changes

- 5149270: Webhook types and per-endpoint API versioning:

  - `WebhookEndpoint.object` is now `"webhook"` (was incorrectly typed as `"webhook_endpoint"`, so equality checks never matched the real payload).
  - `WebhookPayload` now includes `mode` (`"live" | "sandbox"`) and `apiVersion`, which Commet always sends on delivered events.
  - `WebhookTestResult` now includes `deliveryId`, returned by the test endpoint so you can trace the delivery.
  - Removed the phantom `WebhookData.id` field that the API never returns — use `subscriptionId` / `customerId` instead.
  - `webhooks.create` accepts an optional `apiVersion` to pin the endpoint to a specific API version. When omitted, the endpoint inherits the version of the request that creates it (i.e. the SDK's version), so the payloads you receive match the types you parse with.
  - `WebhookEndpoint` now exposes `apiVersion` (the version the endpoint is pinned to).
  - Added `webhooks.update(...)` for the new `PUT /webhooks/{id}` endpoint.

### Patch Changes

- 5b172c0: Add `webhooks.get(...)` to retrieve a single webhook endpoint via `GET /webhooks/{id}`.

## 5.0.0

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

## 4.6.0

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

## 4.5.0

### Minor Changes

- dcdc94a: Add `subscriptions.uncancel()` method to revert a scheduled cancellation

## 4.4.1

### Patch Changes

- bdcd4ef: Remove unused `"tiered"` value from `PlanDetailFeature.overage.model` type — the platform no longer supports tiered pricing

## 4.4.0

### Minor Changes

- 1535b32: feat: config-as-code with `defineConfig()` and `commet push`/`pull`

  **@commet/node:**

  - Added `defineConfig()` for defining features and plans as code in `commet.config.ts`
  - Added `createCommet(config, options)` factory with full type inference from config
  - `Commet` and `CustomerContext` are now generic over `TConfig` — `seats.add()` only accepts seat feature codes, `usage.track()` only metered codes, `features.check()` any feature code
  - Removed `CommetGeneratedTypes` module augmentation system — types now flow directly from config via `const` generic

  **commet (CLI):**

  - Added `commet push` — syncs `commet.config.ts` to remote with interactive diff and confirmation
  - Updated `commet pull` — generates `commet.config.ts` from remote state with diff before overwriting
  - Both commands support `--yes` (skip prompt), `--dry-run` (show diff only), `--json` (structured output for agents/CI)
  - Removed `.commet/types.d.ts` generation

## 4.3.0

### Minor Changes

- c3cf2d8: Rename feature type enum value from `metered` to `usage` to disambiguate from the plan consumption model.

  Feature types are now `boolean | usage | seats`. The consumption model `metered` is unchanged.

## 4.2.0

### Minor Changes

- d559237: Add `featureCode` as the recommended param for seats operations (`add`, `remove`, `set`, `getBalance`). The `seatType` param is now deprecated but continues to work. Response objects now include both `featureCode` and `seatType` fields.

## 4.1.0

### Minor Changes

- a9bf1cf: Add `one_time` to `BillingInterval` type for lifetime/one-time payment plans

## 4.0.0

### Major Changes

- 40158ef: Remove `archive()` method and `isActive` from Customer type. Pin SDK to API version `2026-05-12`.

## 3.2.0

### Minor Changes

- da80a74: Add integration registry to telemetry headers

  - `@commet/node` exports `registerIntegration(name, version)` and includes an `integrations` array in the `commet-client-info` header
  - `@commet/next`, `@commet/ai-sdk`, and `@commet/better-auth` auto-register on import
  - Server sees which integration packages are in use per request (e.g. `["@commet/next@0.4.2", "@commet/better-auth@3.0.0"]`)
  - Integration versions injected at build time via tsup — no manual tracking

## 3.1.0

### Minor Changes

- f068bec: Add client telemetry headers for SDK usage analytics

  - Send `User-Agent` with SDK version, runtime, and platform (e.g. `commet-node/3.0.1 node/22.5.0 darwin/arm64`)
  - Send `commet-client-info` header with detailed runtime metadata (SDK version, language, platform, arch, runtime detection for Node/Bun/Deno)
  - Send `commet-client-telemetry` header with last request latency metrics (request ID + duration in ms)
  - SDK version is now injected from package.json at build time — no manual version tracking
  - Opt-out via `new Commet({ apiKey: "...", telemetry: false })`
  - Export `SDK_VERSION` constant

## 3.0.0

### Major Changes

- ed6315a: API versioning support: SDK now targets `/api/v1` and always sends `commet-version` header pinned to the release version. Adds `apiVersion` option to both `CommetConfig` (client-level) and `RequestOptions` (per-request override). Exports `API_VERSION` constant.

### Minor Changes

- 184be03: `commet.subscriptions.get(...)` now exposes scheduled cancellation and discount state.

  `ActiveSubscription` adds two optional nested objects:

  - `cancellation: { scheduledAt, reason, effectiveAt } | null` — populated when a cancellation has been requested but the period has not yet ended. `effectiveAt` is when the subscription will actually finish (= current period end).
  - `discount: { type, value, name, endsAt } | null` — populated when the subscription has an applied discount (promo code, intro offer, etc.).

  Both fields are additive — existing consumers keep working untouched.

  ```ts
  const sub = await commet.subscriptions.get("user_123");
  if (sub?.cancellation) {
    // sub will end on sub.cancellation.effectiveAt
  }
  ```

## 2.0.0

### Major Changes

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

## 1.10.1

### Patch Changes

- 803dfef: Sync webhook event types with the platform.

  - `@commet/node`: expand `WebhookEvent` union to include all 8 events emitted by the platform (`subscription.plan_changed`, `payment.received`, `payment.failed`, `invoice.created`). Type `WebhookData.status` as `SubscriptionStatus` so consumers get autocomplete and exhaustiveness on status switches. Grant access only when status is `"active"` or `"trialing"`; `"pending_payment"` means the first charge has not been confirmed yet — wait for `subscription.activated`.
  - `@commet/better-auth`: add dedicated handlers for the four events that were previously only reachable via `onPayload` — `onSubscriptionPlanChanged`, `onPaymentReceived`, `onPaymentFailed`, `onInvoiceCreated` — so `WebhooksConfig` now covers the full webhook event set.

## 1.10.0

### Minor Changes

- 37ded39: Add `consumptionModel`, `credits`, and `balance` fields to `ActiveSubscription` response from `subscriptions.get()`. Clients can now read credits or balance state for credits/balance plans instead of inferring it. `consumptionModel` is `"metered" | "credits" | "balance"` and indicates which summary (if any) is populated.

## 1.9.0

### Minor Changes

- 06d0041: Add tests, typed error propagation, timeout retry, and version unification

  - Add vitest with 54 tests covering webhooks, HTTP client, retry logic, and error parsing
  - Fix features.check() to propagate API errors instead of swallowing them
  - Remove non-JSON 404 fallback that could hide proxy/CDN errors
  - Retry timeout errors (AbortError/TimeoutError) alongside network errors
  - Remove unused zod dependency
  - Update User-Agent to commet-node/1.9.0

## 1.8.0

### Minor Changes

- 13e0953: Add address support to customer update and refactor customer context to use customerId parameter
- 0b1877d: Replace externalId with id in customers.create for simpler API surface

## 1.7.1

### Patch Changes

- d7f25e1: Improve README documentation across all packages. Add getting started guides, intro descriptions, and consistent header with badges so developers can understand and start using each package directly from the README.

## 1.7.0

### Minor Changes

- b0b4dea: Add `TrackModelTokensParams` type for tracking AI model token usage with `inputTokens`, `outputTokens`, and optional cache tokens. `TrackParams` is now a discriminated union of `TrackUsageParams` (value-based) and `TrackModelTokensParams` (token-based).

### Patch Changes

- b0b4dea: Fix documentation links in READMEs to point to commet.co/docs.

## 1.6.2

### Patch Changes

- 8317ff5: feat: add PricingMarkdown handler for generating pricing pages as markdown

  New `PricingMarkdown` route handler that fetches plans from the Commet API and returns a Resend-style markdown document with pricing tables, usage limits, overage rates, features, and credit packs.

  Also adds `unitName` to `PlanFeature` type for human-readable unit labels in the output.

## 1.6.1

### Patch Changes

- 8231f94: Update SDK to handle normalized API response shapes. Error responses now use `code` instead of `error` field. Validation errors use `details` array instead of `errors` object. Success responses no longer include `message` field.

## 1.6.0

### Minor Changes

- 9ab31e6: Remove changePlan from @commet/node and @commet/better-auth, and align free-plan SDK types with current Commet Billing responses.

## 1.5.0

### Minor Changes

- 6ddf08e: Add creditPacks.list() resource for retrieving active credit packs

## 1.4.3

### Patch Changes

- 1a5a14c: Add optional successUrl parameter to subscriptions.create() for custom checkout redirect

## 1.4.2

### Patch Changes

- 4452a24: Expose plan code field in Plan and PlanDetail types

## 1.4.1

### Patch Changes

- 09fe25f: Updated dependencies and minor fixes

## 1.4.0

### Minor Changes

- 1e0577a: Removed `usage_metric` table. Usage events now use `feature.code` directly as the event identifier. Updated `usage.track()` to accept `feature` parameter instead of `eventType`.

## 1.3.0

### Minor Changes

- 3adc517: Renamed legalName to fullName, removed displayName from Customer schema

## 1.2.0

### Minor Changes

- c78acc6: Normalize SDK method signatures for improved usability

## 1.1.1

### Patch Changes

- c505d8f: ### CustomerContext fixes
  - Fixed `customer.portal.getUrl()` using wrong endpoint (was GET `/portal/url`, now correctly uses POST `/portal/request-access`)
  - Refactored `CustomerContext` to delegate to existing resources.

## 1.1.0

### Minor Changes

- d655a3d: ### Features API

  New `commet.features` resource to check feature access without manual `.find()` on subscription data:

  ```typescript
  // Get feature details with usage
  const seats = await commet.features.get("team_members", userId);
  // { code, name, type, allowed, current, included, remaining, overage, overageUnitPrice }

  // Check boolean feature
  const { allowed } = await commet.features.check("custom_branding", userId);

  // Check if can use one more (metered/seats)
  const { allowed, willBeCharged } = await commet.features.canUse(
    "team_members",
    userId
  );

  // List all features
  const features = await commet.features.list(userId);
  ```

  ### Customer Context

  New `commet.customer()` method returns a scoped context where `externalId` is implicit:

  ```typescript
  const customer = commet.customer(userId);

  // All operations scoped to this customer
  const seats = await customer.features.get("team_members");
  const { allowed } = await customer.features.canUse("team_members");

  await customer.seats.add("member");
  await customer.usage.track("api_call");
  await customer.subscription.get();
  await customer.portal.getUrl();
  ```

  ### FeatureSummary improvements

  Added `overageUnitPrice` to `FeatureSummary` type returned by `subscriptions.get()` for metered and seats features.

## 1.0.1

### Patch Changes

- 1f619fe: Use `GeneratedPlanCode` type in `plans.get()` method for autocomplete support after `commet pull`

## 1.0.0

### Major Changes

- b9b0b31: # Plans-based billing model

  This release introduces a plan-centric approach to subscriptions, replacing the previous item-based model.

  ## @commet/node

  ### New Features

  #### Plans API

  New `commet.plans` resource for listing and retrieving pricing plans:

  ```typescript
  // List all public plans
  const plans = await commet.plans.list();

  // Include private plans
  const allPlans = await commet.plans.list({ includePrivate: true });

  // Get specific plan with full details
  const plan = await commet.plans.get("plan_pro");
  console.log(plan.data.prices); // [{ billingInterval: 'monthly', price: 9900 }]
  console.log(plan.data.features); // [{ code: 'api_calls', type: 'metered', includedAmount: 1000 }]
  ```

  #### Simplified Subscriptions

  Subscribe customers to plans directly:

  ```typescript
  // Create subscription with plan
  const sub = await commet.subscriptions.create({
    externalId: "user_123",
    planId: "plan_pro",
    billingInterval: "monthly",
    initialSeats: { editor: 5 },
  });

  // Get active subscription
  const active = await commet.subscriptions.get({ externalId: "user_123" });

  // Change plan
  await commet.subscriptions.changePlan({
    externalId: "user_123",
    planId: "plan_enterprise",
  });

  // Cancel
  await commet.subscriptions.cancel({ externalId: "user_123" });
  ```

  #### New Type Helpers

  ```typescript
  // Plan and feature type inference from `commet pull`
  type PlanCode = GeneratedPlanCode; // 'starter' | 'pro' | 'enterprise'
  type FeatureCode = GeneratedFeatureCode; // 'api_calls' | 'storage' | 'seats'
  ```

  ### Breaking Changes

  #### Portal API

  Method renamed for clarity:

  ```typescript
  // Before
  await commet.portal.requestAccess({ externalId: "user_123" });

  // After
  await commet.portal.getUrl({ externalId: "user_123" });
  ```

  #### Usage API

  Method renamed to be more intuitive:

  ```typescript
  // Before
  await commet.usage.create({ eventType: 'api_call', customerId: 'cus_123', ... })

  // After
  await commet.usage.track({ eventType: 'api_call', externalId: 'user_123', ... })
  ```

  #### Subscriptions API

  Simplified from items-based to plan-based:

  ```typescript
  // Before
  await commet.subscriptions.create({
    customerId: "cus_123",
    items: [{ priceId: "price_xxx", quantity: 1 }],
  });
  await commet.subscriptions.list({ customerId: "cus_123" });

  // After
  await commet.subscriptions.create({
    externalId: "user_123",
    planId: "plan_pro",
    billingInterval: "monthly",
  });
  await commet.subscriptions.get({ externalId: "user_123" });
  ```

  #### Seats API

  `bulkUpdate` renamed to `setAll`:

  ```typescript
  // Before
  await commet.seats.bulkUpdate({ customerId: 'cus_123', seats: [...] })

  // After
  await commet.seats.setAll({ externalId: 'user_123', seats: [...] })
  ```

  #### Type Exports

  - `GeneratedProductId` deprecated in favor of `GeneratedPlanCode`
  - New `GeneratedFeatureCode` type for feature codes
  - Several param types renamed for consistency (e.g., `CreateParams`, `UpdateParams`)

  #### Environment URL

  Sandbox environment URL changed from `sandbox.commet.co` to `beta.commet.co`.

  ***

  ## commet (CLI)

  ### Breaking Changes

  #### Type Generation

  The `commet pull` comma nd now generates plan and feature types instead of product types:
  The `commet pull` comma nd now generates plan and feature types instead of product types:

  ```typescript
  // Before (.commet/types.d.ts)
  interface CommetGeneratedTypes {
    eventType: "api_call" | "storage_used";
    seatType: "editor" | "viewer";
    productId: "prod_starter" | "prod_pro";
  }

  // After (.commet/types.d.ts)
  interface CommetGeneratedTypes {
    eventType: "api_call" | "storage_used";
    seatType: "editor" | "viewer";
    planCode: "starter" | "pro" | "enterprise";
    featureCode: "api_calls" | "storage" | "seats";
  }
  ```

  #### Environment URL

  Sandbox environment URL changed from `sandbox.commet.co` to `beta.commet.co`.

  ### Migration Guide

  1. Run `commet pull` to regenerate types with new plan/feature codes
  2. Update any code using `GeneratedProductId` to use `GeneratedPlanCode`
  3. If using sandbox environment, CLI will now connect to `beta.commet.co`

## 0.11.0

### Minor Changes

- bb2e7b2: Add customer portal access generation

  New `portal.requestAccess()` method to generate secure portal URLs for customers. Supports three mutually exclusive identifiers: `externalId`, `customerId`, or `email`. TypeScript enforces proper usage through discriminated union types.

## 0.10.1

### Patch Changes

- 9d50b27: Export Webhooks class for direct usage in framework integrations

  The `Webhooks` class is now exported from the main package, allowing framework-specific packages like `@commet/next` to use it for signature verification without instantiating a full Commet client.

## 0.10.0

### Minor Changes

- c9f67b7: Production-ready billing integration with checkout URLs and webhook verification

  ### Checkout URLs

  Subscriptions created with `status: "pending_payment"` now return a `checkoutUrl` for payment collection.

  ```typescript
  const subscription = await commet.subscriptions.create({
    externalId: userId,
    items: [{ priceId: "price-uuid", quantity: 1 }],
    status: "pending_payment", // Generates checkoutUrl
  });

  // Redirect user to payment
  window.location.href = subscription.data.checkoutUrl;
  ```

  ### Webhook Verification

  New `webhooks` resource provides secure signature verification methods.

  ```typescript
  // Verify and parse in one step
  const payload = commet.webhooks.verifyAndParse(
    rawBody,
    request.headers.get("x-commet-signature"),
    process.env.COMMET_WEBHOOK_SECRET
  );

  if (!payload) {
    return new Response("Invalid signature", { status: 401 });
  }

  // Handle verified webhook
  if (payload.event === "subscription.activated") {
    await updateUserStatus(payload.data.externalId, { isPaid: true });
  }
  ```

  **Available methods:**

  - `commet.webhooks.verify(payload, signature, secret)` - Returns boolean
  - `commet.webhooks.verifyAndParse(payload, signature, secret)` - Returns parsed payload or null

  **Supported events:**

  - `subscription.created`
  - `subscription.activated`
  - `subscription.canceled`
  - `subscription.updated`

  ### Breaking Changes

  **Subscription status enum updated:**

  - Added: `pending_payment` (awaiting payment)
  - Status flow: `draft` → `pending_payment` → `active` → `completed`/`canceled`

  **TypeScript changes:**

  ```typescript
  interface Subscription {
    status: "draft" | "pending_payment" | "active" | "completed" | "canceled";
    checkoutUrl?: string; // Present when status is "pending_payment"
  }

  interface WebhookPayload {
    event: WebhookEvent;
    timestamp: string;
    organizationId: string;
    data: WebhookData;
  }
  ```

  ### Migration Guide

  Update subscription status checks:

  ```typescript
  // Before
  if (subscription.status === "draft") {
    /* ... */
  }

  // After
  if (subscription.status === "pending_payment") {
    // Show checkout UI with subscription.checkoutUrl
  }
  ```

  See `examples/fixed-saas` for complete integration example.

## 0.9.0

### Minor Changes

- 54840ff: Add product types to CLI and SDK for automatic type inference

  - CLI now fetches and generates productId types from the organization's products
  - Added products list to the API endpoint `/api/cli/types` in the backend
  - SDK includes new `GeneratedProductId` helper type for type-safe product IDs
  - Updated `CreateSubscriptionParams` to use `GeneratedProductId` for autocomplete support
  - CLI `pull` command now displays products count in the output
  - Generated types file includes all products with names and descriptions in comments
  - Module augmentation now includes `productId` in `CommetGeneratedTypes` interface

  After running `commet pull`, developers get automatic autocomplete for productId when creating subscriptions, matching the existing behavior for eventType and seatType.

## 0.8.0

### Minor Changes

- 694275a: Add simple subscriptions API - Create subscriptions with just productId and customerId. Backend auto-configures pricing, quantities, and billing based on product configuration. Supports fixed, usage-based, and seat-based products.

## 0.7.2

### Patch Changes

- 828c3c3: Add /api prefix to all endpoint URLs

  **Changes:**

  - SDK now automatically prefixes all endpoints with `/api`
  - CLI commands now include `/api` prefix in URLs
  - Ensures compatibility with Next.js API routes structure

  **Impact:**

  - SDK endpoints: `/customers` → `/api/customers`
  - CLI endpoints: `/cli/organizations` → `/api/cli/organizations`
  - Auth endpoints already had `/api` prefix (unchanged)

  **Examples:**

  - Before: `https://commet.co/customers` ❌
  - After: `https://commet.co/api/customers` ✅

## 0.7.1

### Patch Changes

- 4303341: Revert API subdomain migration - consolidate to main domains

  **Changes:**

  - Production endpoint: `https://api.commet.co` → `https://commet.co`
  - Sandbox endpoint: `https://api.sandbox.commet.co` → `https://sandbox.commet.co`
  - Consolidated `getWebBaseURL()` and `getApiBaseURL()` into single `getBaseURL()` function
  - All API routes remain at `/api/*` path within these domains

  **Impact:**

  - SDK and CLI now use main domains instead of api subdomains
  - No code changes required for SDK users - only internal URL changes
  - CLI users may need to re-authenticate if experiencing connection issues

  **Example:**

  - Before: `https://api.commet.co/customers`
  - After: `https://commet.co/api/customers`

## 0.7.0

### Minor Changes

- e128940: API endpoint migration to NestJS infrastructure

  **Breaking Changes:**

  - Base URLs updated to new API domains:
    - Sandbox: `https://sandbox.commet.co` → `https://api.sandbox.commet.co`
    - Production: `https://billing.commet.co` → `https://api.commet.co`
  - No code changes required on user side - only internal URL changes

  **What Changed:**

  - HTTP client now points to new API infrastructure
  - All endpoints remain the same, only domain changed
  - Debug logging shows updated URLs
  - CLI now connects to new API endpoints

  **Migration:**

  Users need to update to the latest version to continue using the SDK. No changes to your code are required. CLI users may need to re-authenticate with `commet login` if experiencing connection issues.

## 0.6.1

### Patch Changes

- 911a17f: Add externalId support to all resource methods. All customer-related operations now accept either `customerId` or `externalId` as an alternative identifier, allowing users to reference customers using their own internal IDs.

  **Changes:**

  - Seats: `add()`, `remove()`, `set()`, `bulkUpdate()`, `getBalance()`, `getAllBalances()`, `listEvents()` now accept `externalId`
  - Usage: `create()`, `createBatch()`, `list()` now accept `externalId`
  - Customers: Already supported `externalId` in create, update, and list operations

  **Example:**

  ```typescript
  // Using externalId instead of customerId
  await commet.seats.add({
    externalId: "stripe_cus_xyz",
    seatType: "admin",
    count: 5,
  });

  await commet.usage.create({
    eventType: "api_call",
    externalId: "my_internal_id_123",
    properties: [{ property: "endpoint", value: "/users" }],
  });
  ```

## 0.6.0

### Minor Changes

- f207723: **Simplified and RESTful API structure**

  ## Usage Events API

  - **BREAKING**: Removed `UsageMetricsResource` - metrics are no longer accessible via SDK
  - **BREAKING**: Simplified `UsageResource` - methods now directly on `commet.usage` instead of `commet.usage.events`
    - `commet.usage.events.create()` → `commet.usage.create()`
    - `commet.usage.events.list()` → `commet.usage.list()`
    - `commet.usage.events.retrieve()` → `commet.usage.retrieve()`
    - `commet.usage.events.delete()` → `commet.usage.delete()`
    - `commet.usage.events.createBatch()` → `commet.usage.createBatch()`

  ## Seats API

  - **BREAKING**: Simplified endpoints to follow RESTful conventions

    - All operations now use `/api/seats` endpoint with proper HTTP verbs
    - `customerId` and `seatType` now sent in request body instead of URL path

  - **Endpoint changes**:

    - `POST /customers/{id}/seats/{type}/add` → `POST /seats` with body `{ customerId, seatType, action: "add", count }`
    - `POST /customers/{id}/seats/{type}/remove` → `DELETE /seats` with body `{ customerId, seatType, count }`
    - `POST /customers/{id}/seats/{type}/set` → `PUT /seats` with body `{ customerId, seatType, count }`
    - `POST /customers/{id}/seats/bulk-update` → `PUT /seats/bulk` with body `{ customerId, seats }`
    - `GET /customers/{id}/seats/{type}/balance` → `GET /seats/balance?customerId=...&seatType=...`
    - `GET /customers/{id}/seats/balances` → `GET /seats/balances?customerId=...`

  - **BREAKING**: Removed `getHistory()` method - use `listEvents()` instead

  ## HTTP Client

  - Enhanced `delete()` method to support request body (valid per HTTP spec)
  - Signature: `delete(endpoint, data?, options?)` instead of `delete(endpoint, options?)`

  ## Migration Guide

  ### Usage Events

  ```typescript
  // Before
  await commet.usage.events.create({ ... });
  await commet.usage.metrics.list();

  // After
  await commet.usage.create({ ... });
  // Metrics are no longer available
  ```

  ### Seats

  ```typescript
  // Before
  await commet.seats.add({
    customerId: "cus_123",
    seatType: "admin",
    count: 5,
  });
  await commet.seats.getHistory({ customerId: "cus_123", seatType: "admin" });

  // After
  await commet.seats.add({
    customerId: "cus_123",
    seatType: "admin",
    count: 5,
  }); // Same API, different backend endpoint
  await commet.seats.listEvents({ customerId: "cus_123", seatType: "admin" }); // Use listEvents instead
  ```

  **Note**: While the SDK method signatures remain mostly the same, the underlying HTTP requests have changed significantly. Backend APIs must be updated accordingly.

## 0.5.0

### Minor Changes

- ccc529b: Implement automatic type inference via module augmentation. Types are now automatically applied after running `commet pull` without needing to pass generic type parameters.

  **Breaking change for @commet/node users**: If you were using explicit generic types like `commet.usage.events.create<CommetEventType>()`, you can now simply use `commet.usage.events.create()` and TypeScript will automatically infer the correct types.

  **CLI improvement**: The generated `.commet.d.ts` file is now simpler and only contains the module augmentation declaration, removing the exported `CommetEventType` and `CommetSeatType` types that are no longer needed.

## 0.4.0

### Minor Changes

- 836b309: Convert to monorepo structure with independent packages

  **Breaking Changes:**

  - SDK package renamed from `commet` to `@commet/node`
  - CLI remains as `commet` but is now a separate package

  **Migration Guide:**

  SDK users need to update their imports:

  ```diff
  - import { Commet } from 'commet';
  + import { Commet } from '@commet/node';
  ```

  CLI users have no changes - all commands remain the same.

  **New Features:**

  - Independent versioning for SDK and CLI
  - Smaller SDK package (no CLI dependencies)
  - Turbo-powered parallel builds
  - Changesets for automated versioning and publishing
  - Biome for fast linting and formatting

  See MIGRATION.md for complete details.
