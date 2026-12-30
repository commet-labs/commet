# commet

## 5.17.0

### Minor Changes

- 29f1d03: Sync the Node SDK and the CLI with the current API `2026-08-27` contract, where a plan change can choose when it applies and move a customer to any paid plan.

  - `subscriptions.changePlan` and `subscriptions.previewChange` accept `effective` (`"now"` or `"period_end"`) on a change between paid plans. With it, the new plan can be any paid plan of the organization, inside or outside the subscription's plan group. Without it, the plan group's order and the billing interval decide as before.
  - `PreviewChange` returns `currentPlanOverage` and `newPlanExtraSeats` when `effective` is `"now"`, and `estimatedTotal` includes them.
  - `offers.update` returns `409 offer_terms_locked` when it changes the phases, prices or durations of an Offer that a checkout or subscription already used.
  - `subscriptions.cancel` with `immediate: true` also ends a subscription already scheduled to cancel.
  - CLI: `--effective <effective>` on `commet subscriptions change-plan` and `commet subscriptions preview-change`.

  The bundled documentation matches the current contract and guides.

### Patch Changes

- Updated dependencies [29f1d03]
  - @commet/node@9.21.0

## 5.16.0

### Minor Changes

- 887c43e: Sync the Node SDK and the CLI with the current API `2026-08-27` contract, where a change from a free plan to a paid plan can carry trial days and a deleted customer's `externalId` creates a new customer.

  - `subscriptions.changePlan` and `subscriptions.previewChange` accept `customTrialDays` (0 to 730) on a change from a free plan to a paid plan. It replaces the price's trial; when that trial needs a payment method, the response's `checkoutUrl` saves one with nothing charged and the trial starts then.
  - `customers.create` and `customers.createBatch` with the `externalId` of a deleted customer create a new customer. The `customer_deleted` error code is retired.
  - CLI: `--custom-trial-days <number>` on `commet subscriptions change-plan` and `commet subscriptions preview-change`.

  The bundled documentation matches the current contract and guides.

### Patch Changes

- Updated dependencies [887c43e]
  - @commet/node@9.20.0

## 5.15.0

### Minor Changes

- 91bae77: Sync the Node SDK, the CLI and `@commet/next` with the current API `2026-08-27` contract, where a running trial can be extended and `payout.available` is retired.

  - New `subscriptions.extendTrial({ id, trialEndsAt })` moves the end of a running trial to a later date, at most 730 days from now. Nothing is charged until the new date.
  - New webhook event: `trial.extended`, with `previousTrialEndsAt` and `trialEndsAt`.
  - The `payout.available` webhook event is removed, with `PayoutAvailableData`. It was never sent.
  - CLI: `commet subscriptions extend-trial --id <id> --trial-ends-at <date>`.
  - `@commet/next`: the `onTrialExtended` handler; `onPayoutAvailable` is removed.

  The bundled documentation matches the current contract and guides, including the request limits the API enforces: plan codes up to 100 characters, feature codes up to 50, credit amounts up to 2,147,483,647, pauses up to 36,500 days, exchange rates with at most two decimals, non-negative `includedCredits` and `includedBalance`, and Offer amounts in a supported currency.

### Patch Changes

- Updated dependencies [91bae77]
  - @commet/node@9.19.0

## 5.14.0

### Minor Changes

- 836378a: Sync the Node SDK and the CLI with the current API `2026-08-27` contract, where Markets and price variants are retired.

  - `markets.get`, `markets.list`, `markets.create`, `markets.update` and `markets.delete` are deprecated: `list` returns an empty list, `get` returns 404, and `create`, `update` and `delete` send no body and return 410. `CreateMarketParams` is removed.
  - `marketPrices` and `inheritsFromPriceId` on `plans.addPrice` and `plans.updatePrice` are deprecated. Plan prices return `inheritsFromPriceId: null` and an empty `marketPrices`.
  - CLI: the `commet markets` commands are deprecated and no longer take flags.

  The bundled documentation matches the current contract and guides.

### Patch Changes

- Updated dependencies [836378a]
  - @commet/node@9.18.0

## 5.13.0

### Minor Changes

- 036b094: Sync the Node SDK, the CLI and `@commet/next` with the current API `2026-08-27` contract, where purchased credits and loaded balance can expire a number of months after each purchase.

  - `plans.create`, `plans.update` and `plans.updateDraft` (`rules.purchaseExpiry`) accept `purchaseExpiry: { count, interval: "month" }`, from 1 to 120 months, or `null` so purchases never expire. `Plan` returns `purchaseExpiry`.
  - `Subscription` returns `credits.nextExpiration` and `balance.nextExpiration`: the purchased amount that expires next and its `expiresAt`, or `null` when nothing purchased has an expiry date.
  - New webhook events: `credits.purchase_expired` and `balance.purchase_expired`.
  - CLI: `--purchase-expiry` on `commet plans create` and `commet plans update`.
  - `@commet/next`: the `onCreditsPurchaseExpired` and `onBalancePurchaseExpired` handlers.

  The bundled documentation matches the current contract and guides.

### Patch Changes

- Updated dependencies [036b094]
  - @commet/node@9.17.0

## 5.12.0

### Minor Changes

- 5b0c900: Sync the Node SDK, the CLI and `@commet/next` with the current API `2026-08-27` contract, which retires credit packs. Customers buy credits by quantity at the plan's price per credit with `subscriptions.purchaseCredits({ id, quantity })`.

  - `creditPacks.list`, `creditPacks.create`, `creditPacks.update` and `creditPacks.delete` are deprecated. `list` always returns an empty list. `create`, `update` and `delete` no longer take pack fields, return `void`, and the API answers them with `410 endpoint_deprecated`.
  - Removed types: `CreditPack` and `CreateCreditPackParams`. `UpdateCreditPackParams` keeps only `id`. Code that passes pack fields to these methods no longer compiles; those calls already fail at the API.
  - `subscriptions.purchaseCredits` with `creditPackId` is rejected with `credit_pack_not_found` and charges nothing: send `quantity`. The `credit_pack_unavailable` error no longer exists.
  - Plans return an empty `creditPacks` list for every country, `plans.updateDraft` only accepts an empty `creditPackPrices`, and the `credits.purchased` webhook's `creditPackName` reads `Credit purchase`.
  - CLI: `commet credit-packs create` and `commet credit-packs update` no longer take pack flags.
  - `@commet/next`: the `includeCreditPacks` option of `PricingMarkdown` is deprecated and does nothing. The pricing page no longer calls the credit packs endpoint or renders a credit packs section.

  The bundled documentation matches the current contract and guides.

### Patch Changes

- Updated dependencies [5b0c900]
  - @commet/node@9.16.0

## 5.11.0

### Minor Changes

- 7667cf4: Sync the Node SDK and the CLI with the current API `2026-08-27` contract:

  - `usage.check` and `featureAccess.get` answer for Commet when it does not answer: after the SDK's retries, a 5xx, a timeout or a network error returns `UsageCheckFallback` or `FeatureAccessFallback`, with `allowed: true` and `fallback: true` plus the feature code (and the quantity) you sent, instead of throwing. A 4xx still throws. Their return types are now `UsageCheck | UsageCheckFallback` and `FeatureAccess | FeatureAccessFallback`, so code that reads fields such as `type`, `consumptionModel` or `usage` checks `"fallback" in result` first.
  - `plans.updateDraft` accepts volume prices: `creditPurchaseTiers` for credit purchases and `topUpTiers` for balance top-ups.
  - `subscriptions.create` accepts `nequi` in `paymentMethodTypes`, and transactions can return it as `paymentMethod`.
  - A usage check on an unlimited metered feature returns `remaining: null`.
  - New error `service_unavailable` (503 with `Retry-After`) while Commet cannot reach its database; the SDK retries it like other 503s.

  The bundled documentation matches the current contract.

### Patch Changes

- 5e18540: The agent info now advertises `https://commet.co/mcp`, the canonical MCP endpoint, instead of the deprecated `/mcp/v2`.
- da6cd4f: `commet push` and `commet pull` now show plan prices correctly in the diff. Plan prices are in the currency's minor unit (cents for USD), but the diff divided them by 10000, so a $49 plan showed as "$0.49". The `defineConfig` JSDoc now says `PriceDef.amount` is in minor units (`4900` = $49.00), which is what `commet push` sends, and documents `overage.unitPrice` as rate scale (`10000` = $1.00).

  `commet create` can now scaffold the `quota` and `webhooks` templates.

- d14b33e: README corrections only, no code changes:

  - `@commet/next`: plan changes fire `subscription.plan_changed` (`onSubscriptionPlanChanged`), not `onSubscriptionUpdated`.
  - `@commet/node`: the quick start uses one feature code and the created customer's ID, and `apiKey: process.env.COMMET_API_KEY!` compiles under strict TypeScript.
  - `@commet/node` and `commet`: `commet pull` writes `commet.config.ts`. It does not generate types, so the READMEs no longer promise autocomplete for plan and feature codes.
  - `commet`: the command list now includes `create`, `agents`, `doctor` and the API resource command groups.

- Updated dependencies [da6cd4f]
- Updated dependencies [cdaf7ff]
- Updated dependencies [d14b33e]
- Updated dependencies [7667cf4]
  - @commet/node@9.15.0

## 5.10.0

### Minor Changes

- a141b03: Add `commet init`: it keeps a project's API key, uses your CLI session's sandbox, or creates a Commet organization with no account, writes its sandbox key and prints a claim link. `commet create` resolves credentials the same way. The CLI follows `COMMET_BASE_URL`, and a saved session is only used on the host it was created on.

### Patch Changes

- Updated dependencies [eb039f5]
  - @commet/node@9.14.0

## 5.9.0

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

### Patch Changes

- Updated dependencies [ec431d5]
  - @commet/node@9.13.0

## 5.8.0

### Minor Changes

- 6ba8d69: Sync the Node SDK and the CLI with the current API `2026-08-27` contract:

  - `subscriptions.purchaseCredits`, `subscriptions.topupBalance` and `subscriptions.activateAddon` accept `successUrl`. When the subscription has no saved payment method, they return the status `requires_checkout` with a `checkoutUrl` where the customer pays and saves the method in one step.
  - `subscriptions.changePlan` can return the outcome `processing` while its charge is being confirmed.
  - Payment methods include `apple_pay` and `link`.

  The CLI adds the matching `--success-url` flags. The bundled documentation matches the current contract.

### Patch Changes

- Updated dependencies [6ba8d69]
  - @commet/node@9.12.0

## 5.7.0

### Minor Changes

- 370a86f: Sync the Node SDK and the CLI with the current API `2026-08-27` contract:

  - Plans can give unlimited plan credits or plan balance. `plans.create` and `plans.update` accept `unlimitedPlanCredits` and `unlimitedPlanBalance`, draft rules accept them too, and plans return them. Subscriptions, usage checks, usage events and feature access return `unlimited`, and omit the plan and total amounts when it is true.
  - Credit purchases, balance top-ups and add-on activations return a `status`: `processing` when the payment method confirms later, and the credits, balance or add-on arrive once it is confirmed.
  - Transactions return `amountRefunded`, and `transactions.refund` accepts `amount` for a partial refund.
  - A version move can charge a subscriber in USD: `subscriptions.changeVersion`, `plans.createMove`, `plans.publishDraft` and `plans.archiveExperiment` accept `currency`, and the scheduled version change returns it. New errors `currency_held_by_payment_method`, `currency_held_by_customer_credit`, `currency_held_by_balance_plan`, `currency_held_by_fixed_amount_discount`, `currency_held_by_prepaid_period` and `currency_held_by_scheduled_pause`.
  - `customers.createBatch` accepts `businessTaxId` for each customer.
  - `invoices.updateStatus` is deprecated and no longer takes a status: the API no longer changes the invoice, which is paid when its charge settles.

  The CLI adds the matching flags, such as `--unlimited-plan-credits`, `--unlimited-plan-balance` and `--amount` on `commet transactions refund`. The bundled documentation matches the current contract.

### Patch Changes

- Updated dependencies [370a86f]
  - @commet/node@9.11.0

## 5.6.0

### Minor Changes

- ea3a487: Sync the Node SDK, the CLI and the Next.js webhooks with the current API `2026-08-27` contract, which adds plan versions:

  - Plans have versions. Editing a plan publishes a new version, and existing subscriptions stay on theirs until moved. `plans.listVersions`, `plans.getVersion`, `plans.compareVersions` and `plans.createVersion` read and publish versions; `plans.createDraft`, `plans.updateDraft`, `plans.publishDraft` and the other draft methods prepare one; `plans.createExperiment`, `plans.makeExperimentCurrent`, `plans.archiveExperiment` and the other experiment methods sell a version through its own code; `plans.createMove`, `plans.cancelMove` and the other move methods move subscribers to a newer version; `plans.listSubscribersNeedingAChange` and `plans.keepSubscriberOnVersion` handle the subscribers that do not fit it.
  - `subscriptions.changeVersion` moves one subscription to a newer version of its plan, now or at the end of the period, and `subscriptions.revokeScheduledVersionChange` cancels a pending move. Subscriptions return `planVersion` and `scheduledVersionChange`.
  - `subscriptions.create` accepts `planVersionId`, and `planCode` as `<plan code>:<experiment code>` to sell an experiment. `subscriptions.list` filters by `planVersionId`.
  - Plans return `countries`. `addons.create`, `addons.update`, `creditPacks.create` and `creditPacks.update` accept `planIds`, and add-ons and credit packs return them. `subscriptions.previewChange` returns `deactivatedAddons`.
  - New webhook events `subscription.version_changed` and `subscription.version_change_canceled`.
  - New errors `plan_version_not_found`, `plan_experiment_not_found`, `subscribers_do_not_fit`, `version_not_newer`, `addon_unavailable` and `credit_pack_unavailable`.

  The CLI adds the matching commands and flags, such as `commet plans list-versions`, `commet plans create-move`, `commet subscriptions change-version` and `--plan-version-id`, and `commet push` notes that existing subscriptions stay on their plan version. `@commet/next` adds the `onSubscriptionVersionChanged` and `onSubscriptionVersionChangeCanceled` handlers. The bundled documentation and webhook descriptions match the current contract.

### Patch Changes

- Updated dependencies [ea3a487]
  - @commet/node@9.10.0

## 5.5.0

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

### Patch Changes

- Updated dependencies [37940dd]
  - @commet/node@9.9.0

## 5.4.0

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

### Patch Changes

- Updated dependencies [58a7628]
  - @commet/node@9.8.0

## 5.3.0

### Minor Changes

- 530a3f5: Support paying billing periods in advance: `subscriptions.createPrepaidPeriodsCheckout`, the `prepaidPeriods` and `cancelAtPeriodEnd` parameters of `subscriptions.create`, and the `prepayment`, `prepaid_period`, `google_pay` and `smartpix` enum values. The CLI adds `subscriptions create-prepaid-periods-checkout` and the `--prepaid-periods` and `--cancel-at-period-end` flags, and the bundled documentation includes Pay in Advance.

### Patch Changes

- Updated dependencies [530a3f5]
  - @commet/node@9.7.0

## 5.2.2

### Patch Changes

- 02a73c1: Support the `semiannual` billing interval: plan prices, subscriptions, plan changes, promo codes, offer phase durations and `commet.config.ts` prices accept it, and the bundled documentation describes it. `PricingMarkdown` labels it `/6 mo`.
- Updated dependencies [02a73c1]
  - @commet/node@9.6.0

## 5.2.1

### Patch Changes

- ba183a4: Refresh the bundled documentation from commet.co/docs, include the webhooks contract, and sync two operation descriptions with the current API contract.
- Updated dependencies [ba183a4]
  - @commet/node@9.5.0

## 5.2.0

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

### Patch Changes

- Updated dependencies [e5d6816]
  - @commet/node@9.4.0

## 5.1.3

### Patch Changes

- cd66974: Regenerate the Node SDK and CLI from the current API contract, including GBP currency support, active-subscription Offer behavior, and the latest canonical installed documentation.
- Updated dependencies [cd66974]
  - @commet/node@9.3.0

## 5.1.2

### Patch Changes

- Updated dependencies [005d7ea]
  - @commet/node@9.2.0

## 5.1.1

### Patch Changes

- 1c9d0d3: Align the Plan Grant contract with temporary Feature Access overlays.

  A Plan Grant expands an active subscription's feature access using a higher plan in the same plan group. It does not change the base plan, price, billing interval, invoices, or seats.

  - `customers.createPlanGrant` takes `subscriptionId` instead of `billingInterval`.
  - `PlanGrant` exposes `basePlanId` and `planReleaseId` instead of `planPriceId` and `billingInterval`.
  - The `plan_grant` invoice line type is removed.
  - CLI: `commet customers create-plan-grant` takes `--subscription-id` instead of `--billing-interval`.

- Updated dependencies [1c9d0d3]
  - @commet/node@9.1.1

## 5.1.0

### Minor Changes

- 36f8771: Ship the complete generated API surface, including customer plan grants, the complete serialized documentation, actionable SDK errors, generated CLI resources, agent setup, and local compatibility diagnostics.

### Patch Changes

- Updated dependencies [36f8771]
  - @commet/node@9.1.0

## 5.0.1

### Patch Changes

- 874a813: Install Commet agent skills from the canonical `commet-labs/skills` repository.

## 5.0.0

### Major Changes

- 2c6b019: Align the Node SDK and CLI with API `2026-07-31`: replace pricing Market Groups with top-level Markets, make Offers independent from purposes and plan-price associations, and expose target-aware Offer Applications on subscriptions.

### Patch Changes

- Updated dependencies [2c6b019]
  - @commet/node@9.0.0

## 4.0.0

### Major Changes

- d2010c1: Align the CLI with v8 by adding Offers, pricing Market Groups, selectable price variants, Offer-aware subscription flows, and the current customer and subscription fields.

  This release replaces `usage track --feature` with `--feature-code`, replaces its inline idempotency key with `--event-id`, replaces `feature-access can-use` with `usage check`, makes Promo Codes reference Promotional Offers, and sends quota idempotency keys as HTTP request options.

  Document Offers, pricing Markets, selectable price variants, and the current plan-change behavior in the Node SDK.

### Patch Changes

- Updated dependencies [d2010c1]
  - @commet/node@8.0.1

## 3.1.11

### Patch Changes

- Updated dependencies [870bc39]
  - @commet/node@8.0.0

## 3.1.10

### Patch Changes

- Updated dependencies
  - @commet/node@7.10.0

## 3.1.9

### Patch Changes

- Updated dependencies [fe7d709]
  - @commet/node@7.9.0

## 3.1.8

### Patch Changes

- Updated dependencies [71b4c21]
  - @commet/node@7.8.0

## 3.1.7

### Patch Changes

- Updated dependencies [08e8ac1]
  - @commet/node@7.7.0

## 3.1.6

### Patch Changes

- 904147f: Fix CLI flags that produced requests the API rejected or ignored:

  - The plans subcommands (`add-feature`, `update-feature`, `remove-feature`, `add-price`, `update-price`, `delete-price`, `set-default-price`, `set-regional-prices`, `delete-regional-prices`) sent the plan identifier as `planId`, so requests went to `/plans/undefined/...`. The `--plan-id` flag now maps to the `id` param the SDK expects.
  - `--overage-enabled`/`--overage-unit-price` and the `--intro-offer-*` flags sent flat keys the API strips. They now build the nested `overage` and `introOffer` objects.
  - Removed `--domain`, `--website`, `--language`, and `--industry` from `customers create`/`update` — the API does not accept these fields.
  - `features create --type` help now lists the `quota` type.
  - The `commet listen` example now uses a real event (`invoice.created`), and the agent help advertises the single MCP endpoint — the organization behind your credentials determines sandbox vs live mode.

## 3.1.5

### Patch Changes

- Updated dependencies [6202ef0]
  - @commet/node@7.6.0

## 3.1.4

### Patch Changes

- Updated dependencies [a1bb118]
  - @commet/node@7.5.0

## 3.1.3

### Patch Changes

- Updated dependencies [2ad982a]
  - @commet/node@7.4.0

## 3.1.2

### Patch Changes

- ec26b3b: fix(listen): accept full URLs without an explicit port. `commet listen https://app.localhost/webhooks` now works, so apps served behind named-host dev proxies (portless and similar) can receive forwarded events. A port is still required for the bare `host:port` shorthand.

## 3.1.1

### Patch Changes

- Updated dependencies [00e5e6b]
  - @commet/node@7.3.0

## 3.1.0

### Minor Changes

- bb5f27e: Add `payments` commands (`create`, `charge`, `get`, `list`, `cancel`) and subscription recovery commands (`reactivate`, `create-recovery-link`, `update-payment-method`) to the CLI.

### Patch Changes

- Updated dependencies [bb5f27e]
  - @commet/node@7.2.0

## 3.0.1

### Patch Changes

- Updated dependencies [9cbc23f]
  - @commet/node@7.1.0

## 3.0.0

### Major Changes

- 14fddc3: **Breaking:** The `features` command now manages the feature catalog: `commet features list` returns every feature definition in your organization and `commet features get --code <code>` fetches one. Checking a customer's access moved to the new `feature-access` command group:

  - `commet feature-access list --customer-id <id>`
  - `commet feature-access get --customer-id <id> --code <code>`
  - `commet feature-access can-use --customer-id <id> --code <code>`

  Existing invocations of `commet features get --customer-id <id>` and `commet features can-use` no longer work — use the `feature-access` equivalents above.

  `commet pull` / `commet push` continue to read the catalog through `features.list()`; config sync behavior is unchanged.

### Minor Changes

- dff3b60: Three new resource command groups complete the CLI's coverage of the @commet/node SDK surface:

  - `commet payouts` — `request --amount <n>`, `add-bank-account --account-number <number> --account-holder-name <name>`, `complete-verification --email <email> --business-type <type> --business-url <url> --document-url <url> --bank <json>`
  - `commet test-clock` — `get`, `advance --advance-days <n> | --frozen-time <ts>`, `process-billing` (sandbox only)
  - `commet quota` — `add`, `set`, `remove`, `get`, `get-all` for customer quota allowances by feature code

### Patch Changes

- Updated dependencies [14fddc3]
  - @commet/node@7.0.0

## 2.2.9

### Patch Changes

- Updated dependencies [3d75493]
- Updated dependencies [3bbdf3e]
  - @commet/node@6.0.0

## 2.2.8

### Patch Changes

- Updated dependencies [de7f9e8]
  - @commet/node@5.5.1

## 2.2.7

### Patch Changes

- 38546f7: `commet listen` now shows a clear "Your session expired" message and suggests running `commet login` when the session is no longer valid, instead of a generic "Failed to start listen session" error.

## 2.2.6

### Patch Changes

- Updated dependencies [f17426a]
  - @commet/node@5.5.0

## 2.2.5

### Patch Changes

- Updated dependencies [c701f18]
  - @commet/node@5.4.0

## 2.2.4

### Patch Changes

- Updated dependencies [326ff6c]
  - @commet/node@5.3.0

## 2.2.3

### Patch Changes

- Updated dependencies [d8c151a]
  - @commet/node@5.2.0

## 2.2.2

### Patch Changes

- 5638668: Add `webhooks get` and `webhooks update` commands, and a `--api-version` flag to `webhooks create` to pin an endpoint to an API version.
- Updated dependencies [5149270]
- Updated dependencies [5b172c0]
  - @commet/node@5.1.0

## 2.2.1

### Patch Changes

- ef37c57: Remove deprecated `api-key` command from CLI help and agent info. Running `commet api-key` now shows a deprecation notice pointing to `commet api-keys create`.

## 2.2.0

### Minor Changes

- ada3c5e: Add resource commands to CLI and fix API key prefix.

  **CLI:**

  - 15 resources with 86 subcommands — every SDK method available as `commet <resource> <action> [--flags]`
  - `commet link` auto-generates and stores an API key for the linked org
  - `commet --output agent` now includes full resource schema for agent discovery
  - `commet api-key` deprecated in favor of `commet api-keys create`
  - Declarative registry + factory pattern — no per-resource command files

## 2.1.0

### Minor Changes

- 00e83a1: Add update notification to CLI. Checks npm registry every 24h and shows a message when a newer version is available. Skipped in agent mode, CI, or when `COMMET_NO_UPDATE_CHECK=1` is set.

## 2.0.0

### Major Changes

- 8353a7c: Agent-first CLI redesign with COMMET_API_KEY support and telemetry.

  **Breaking changes:**

  - Removed `agent-info` command — use `commet --output agent` instead
  - Removed `switch` command — use `commet link --org <other-org>` instead
  - Removed `unlink` command — use `commet link --clear` instead
  - Removed `list` command — use `commet pull --dry-run` instead
  - Replaced `--json` flag with `--output agent|human` (default: human)
  - Error responses changed from `{error: string}` to `{error: {code, message}}`

  **New features:**

  - `COMMET_API_KEY` env var for CI/agent auth — no login or link required
  - `commet api-key` command to generate API keys from the terminal
  - `commet link` now handles switch (re-run) and unlink (`--clear`)
  - `commet --output agent` returns full capabilities JSON with MCP server URLs
  - Client-side telemetry (fire-and-forget, opt-out via DO_NOT_TRACK=1)
  - Telemetry headers on all API requests (User-Agent, commet-client-info)
  - Crash handler reports uncaught exceptions
  - Structured error codes on all error paths

## 1.11.0

### Minor Changes

- c2bcef7: Improve CLI for both human and agent use

  - Add `commet agent-info` command: JSON output with project status, setup hints, and every command's non-interactive usage string
  - Add `commet orgs` command: list organizations with `--json` support
  - Add `--org <slug-or-id>` flag to `link` and `switch` to skip interactive selection
  - Add `--json` flag to `list` for structured output
  - Add branded default screen (`commet` with no args) showing status and available commands
  - Add detailed `--help` with examples to every command
  - Remove `whoami` and `info` (redundant with default screen and agent-info)
  - Fix exit codes: all error paths now use `process.exit(1)` consistently

## 1.10.0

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

## 1.9.1

### Patch Changes

- c3cf2d8: Rename feature type enum value from `metered` to `usage` to disambiguate from the plan consumption model.

  Feature types are now `boolean | usage | seats`. The consumption model `metered` is unchanged.

## 1.9.0

### Minor Changes

- 351c323: Accept a full URL in `commet listen` instead of just a port number. Supports `localhost:3000`, `local.commet.co:3010/webhooks`, or a bare port for backwards compatibility.

## 1.8.1

### Patch Changes

- aa93179: fix: clean up CLI API configuration

## 1.8.0

### Minor Changes

- ba8edda: Add `commet listen` command for real-time webhook forwarding to localhost during development

## 1.7.0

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

## 1.6.0

### Minor Changes

- 8fa823e: `commet create` now supports fully non-interactive usage for CI, scripts, and AI coding agents. Every prompt has an equivalent flag, and missing required inputs fail fast with a helpful message instead of hanging.

  New flags:

  - `--org <slug>` — select organization by slug or ID
  - `--skills` / `--no-skills` — skip the agent skills prompt
  - `-y, --yes` — accept defaults for optional prompts

  Non-TTY detection: when stdin is not a TTY, missing inputs produce a clear error listing the required flag and available values, rather than silently hanging on an inquirer prompt.

  Example:

  ```bash
  commet create my-app --template=fixed --org=my-sandbox --no-skills
  ```

### Patch Changes

- 127c714: Fix `commet -V` and `commet --help` incorrectly printing "Error: 1.5.0" after valid output. Commander throws typed exit exceptions for version/help flags; the handler now checks the error `code` instead of the message.

## 1.5.0

### Minor Changes

- 39730b5: `commet create` now resolves `workspace:*` dependencies to the latest published npm version when scaffolding a project. This lets the monorepo link `examples/*` to local packages for immediate feedback, while users who run `commet create` get a standalone project with real installable versions.

## 1.4.3

### Patch Changes

- 35c7513: Fix agent skills installation in `commet create` with interactive skill selection

## 1.4.2

### Patch Changes

- e33041b: Remove non-functional agent skills prompt from `commet create`

## 1.4.1

### Patch Changes

- f3c1642: Point CLI skills install to standalone commet-labs/commet-skills repo
- ea587f9: Update CLI skills installation to use standalone commet-skills repository

## 1.4.0

### Minor Changes

- 1023b83: Add agent skills prompt to `commet create` — asks users if they want to install the Commet skill from skills.sh during project scaffolding

## 1.3.1

### Patch Changes

- d7f25e1: Improve README documentation across all packages. Add getting started guides, intro descriptions, and consistent header with badges so developers can understand and start using each package directly from the README.

## 1.3.0

### Minor Changes

- a1270db: Automatically create an API key and configure `.env` during `commet create`, removing the manual step of creating a key in the dashboard. Also restricts `commet create` to sandbox environment only.

## 1.2.1

### Patch Changes

- b0b4dea: Fix documentation links in READMEs to point to commet.co/docs.

## 1.2.0

### Minor Changes

- b50fd40: Integrated create flow: login, org selection, and plan creation in a single command. Removed auto-install of dependencies.

## 1.1.0

### Minor Changes

- 2bd6f3d: feat: add `commet create` command to scaffold new projects from templates

  Scaffold a new Commet app from the existing example templates (fixed, seats, credits, usage-based) by downloading them directly from GitHub. Supports interactive prompts and flags for quick setup (`commet create my-app -t usage-based`).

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

## 0.8.1

### Patch Changes

- Updated dependencies [c9f67b7]
  - @commet/node@0.10.0

## 0.8.0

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

### Patch Changes

- Updated dependencies [54840ff]
  - @commet/node@0.9.0

## 0.7.4

### Patch Changes

- Updated dependencies [694275a]
  - @commet/node@0.8.0

## 0.7.3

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

- Updated dependencies [828c3c3]
  - @commet/node@0.7.2

## 0.7.2

### Patch Changes

- 737ad93: Fix CLI version display and error handling

  **Changes:**

  - Version now reads from package.json instead of hardcoded value
  - Fixed `--version` command showing error message after displaying version
  - Improved error handling for Commander.js exitOverride mode

  **Before:**

  ```bash
  $ commet --version
  0.3.0
  Error: 0.3.0
  ```

  **After:**

  ```bash
  $ commet --version
  0.7.1
  ```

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

- Updated dependencies [4303341]
  - @commet/node@0.7.1

## 0.7.0

### Minor Changes

- 58a1b3a: CLI endpoints migration to NestJS infrastructure

  **Breaking Changes:**

  - CLI endpoints migrated from Next.js to NestJS:
    - Auth flow stays in web app: `commet.co/api/auth/device/*`
    - Organization and types endpoints now at: `api.commet.co/cli/*`
    - Uses Bearer token authentication with Better Auth

  **What Changed:**

  - Device auth flow remains on web app (unchanged user experience)
  - Organization and types endpoints migrated to NestJS API
  - New URL functions: `getWebBaseURL()` for auth, `getApiBaseURL()` for data
  - CLI now connects to NestJS API for organizations and type definitions

  **Migration:**

  Users need to update to the latest CLI version. No changes to usage required - `commet login`, `commet link`, and `commet pull` work exactly the same way.

## 0.6.0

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

### Patch Changes

- Updated dependencies [e128940]
  - @commet/node@0.7.0

## 0.5.2

### Patch Changes

- Updated dependencies [911a17f]
  - @commet/node@0.6.1

## 0.5.1

### Patch Changes

- Updated dependencies [f207723]
  - @commet/node@0.6.0

## 0.5.0

### Minor Changes

- 54590c9: Refactor CLI structure and improve developer experience

  **Breaking Changes:**

  - File structure changed from `.commet` and `.commet.d.ts` to `.commet/config.json` and `.commet/types.d.ts`
  - Users need to delete old files and run `commet link` and `commet pull` again

  **New Features:**

  - Automatic `tsconfig.json` update when running `commet pull` (adds `.commet/types.d.ts` to include array)
  - Automatic `.gitignore` update in both `commet link` and `commet pull` (adds `.commet/` directory)
  - Works without `tsconfig.json` or `.gitignore` - shows warnings with instructions instead of failing
  - Cleaner output messages without emojis
  - Uses `jsonc-parser` to preserve comments and formatting in `tsconfig.json`

  **Improvements:**

  - Cleaner directory structure with `.commet/` folder containing all generated files
  - `commet unlink` now removes entire `.commet/` directory
  - Better error messages that are simple and actionable
  - Non-blocking warnings when files can't be updated automatically

## 0.4.4

### Patch Changes

- ba5f638: Fix TypeScript module augmentation for inquirer theme in generator utility

## 0.4.3

### Patch Changes

- ccc529b: Implement automatic type inference via module augmentation. Types are now automatically applied after running `commet pull` without needing to pass generic type parameters.

  **Breaking change for @commet/node users**: If you were using explicit generic types like `commet.usage.events.create<CommetEventType>()`, you can now simply use `commet.usage.events.create()` and TypeScript will automatically infer the correct types.

  **CLI improvement**: The generated `.commet.d.ts` file is now simpler and only contains the module augmentation declaration, removing the exported `CommetEventType` and `CommetSeatType` types that are no longer needed.

- Updated dependencies [ccc529b]
  - @commet/node@0.5.0

## 0.4.2

### Patch Changes

- af8c080: Improved CLI authentication flow and user experience

  **Breaking behavior change:**

  - Environment (sandbox/production) is now selected during `commet login` instead of `commet link`
  - The access token is tied to the selected environment, making it more secure and straightforward
  - `commet link` and `commet switch` now only prompt for organization selection

  **UI improvements:**

  - Migrated from `inquirer` to `@inquirer/prompts` for better theming support
  - Added custom Commet brand color (#A0DED4) with mint highlighting for selected options
  - Added graceful Ctrl+C handling with clean exit messages instead of stack traces
  - Improved visual feedback: only the currently selected option is highlighted in color

## 0.4.1

### Patch Changes

- dfc4cca: Add environment selection during login to support isolated sandbox and production platforms

  - Login now prompts user to select between Sandbox (sandbox.commet.co) and Production (billing.commet.co)
  - Authentication tokens are now environment-specific
  - Updated URLs: sandbox uses sandbox.commet.co, production uses billing.commet.co
  - Link and switch commands now use the authenticated environment instead of hardcoded sandbox
  - Updated documentation to clarify that sandbox and production are completely isolated platforms

  **Breaking Change**: Users will need to re-authenticate after upgrading to select their environment.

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

### Patch Changes

- Updated dependencies [836b309]
  - @commet/node@0.4.0
