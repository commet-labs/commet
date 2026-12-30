# Schemas

Generated from Commet API version `2026-08-27`.

## Enums

### BillingInterval

- `"weekly"`
- `"monthly"`
- `"quarterly"`
- `"semiannual"`
- `"yearly"`
- `"one_time"`

### ConsumptionModel

- `"metered"`
- `"credits"`
- `"balance"`

### FeatureType

- `"boolean"`
- `"usage"`
- `"seats"`
- `"quota"`

### InvoiceType

- `"recurring"`
- `"overage"`
- `"plan_change"`
- `"adjustment"`
- `"credit_purchase"`
- `"balance_topup"`
- `"addon_activation"`
- `"one_time_payment"`
- `"reactivation"`
- `"resume"`
- `"prepayment"`

### PaymentMethod

- `"card"`
- `"oxxo"`
- `"mercado_pago"`
- `"google_pay"`
- `"smartpix"`
- `"apple_pay"`
- `"link"`
- `"nequi"`

### PaymentProvider

- `"stripe"`
- `"commet"`
- `"dlocal"`

### SubPaymentMethod

- `"credit_card"`
- `"debit_card"`
- `"prepaid_card"`
- `"bank_transfer"`
- `"account_money"`

### SubscriptionStatus

- `"draft"`
- `"pending_payment"`
- `"trialing"`
- `"active"`
- `"past_due"`
- `"paused"`
- `"canceled"`

### Timezone

- `"UTC"`
- `"America/New_York"`
- `"America/Chicago"`
- `"America/Denver"`
- `"America/Los_Angeles"`
- `"America/Sao_Paulo"`
- `"America/Mexico_City"`
- `"America/Buenos_Aires"`
- `"America/Santiago"`
- `"America/Bogota"`
- `"America/Lima"`
- `"America/Asuncion"`
- `"Europe/London"`
- `"Europe/Paris"`
- `"Europe/Berlin"`
- `"Europe/Madrid"`
- `"Asia/Tokyo"`
- `"Asia/Shanghai"`
- `"Asia/Singapore"`
- `"Asia/Dubai"`
- `"Australia/Sydney"`

### TransactionStatus

- `"pending"`
- `"succeeded"`
- `"failed"`
- `"refunded"`
- `"disputed"`

## Models

### ActiveAddon

- `slug` (`string`, required)
- `name` (`string`, required)
- `basePrice` (`number`, required)
- `featureCode` (`string`, required)
- `featureName` (`string`, required)
- `featureType` (`FeatureType`, required)
- `consumptionModel` (`"boolean" | "metered" | "credits" | "balance"`, required)
- `activatedAt` (`string`, required)
- `object` (`"subscription_addon"`, required)
- `livemode` (`boolean`, required)

### AddedPlanToGroup

- `success` (`boolean`, required)
- `object` (`"plan_group_membership"`, required)
- `livemode` (`boolean`, required)

### Addon

- `id` (`string`, required)
- `name` (`string`, required)
- `slug` (`string`, required)
- `description` (`string | null`, required)
- `basePrice` (`number`, required)
- `featureCode` (`string`, required)
- `featureName` (`string`, required)
- `createdAt` (`string`, required)
- `updatedAt` (`string`, required)
- `consumptionModel` (`"boolean" | "metered" | "credits" | "balance"`, required)
- `includedUnits` (`number | null`, required)
- `overageRate` (`number | null`, required)
- `creditCost` (`number | null`, required)
- `planIds` (`Array<string>`, required) — Plans that sell the add-on.
- `object` (`"addon"`, required)
- `livemode` (`boolean`, required)

### ApiKey

- `id` (`string`, required)
- `name` (`string`, required)
- `prefix` (`string`, required)
- `expiresAt` (`string | null`, required)
- `lastUsedAt` (`string | null`, required)
- `createdAt` (`string`, required)
- `object` (`"api_key"`, required)
- `livemode` (`boolean`, required)

### BalanceAdjustment

- `amount` (`number`, required)
- `newBalance` (`number`, required)
- `reason` (`string | null`, required)
- `object` (`"balance_transaction"`, required)
- `livemode` (`boolean`, required)

### BalanceTopup

- `amount` (`number`, required)
- `status` (`"succeeded" | "processing" | "requires_checkout"`, required) — `succeeded` when the payment was confirmed and the balance was added. `processing` when the payment method confirms later: the balance is added once the payment is confirmed, and nothing is added if it is declined. `requires_checkout` when `successUrl` was sent and the subscription has no saved payment method or the saved one was declined: the balance is added once the customer pays at `checkoutUrl`.
- `checkoutUrl` (`string`, optional) — Hosted checkout where the customer pays the purchase and saves the payment method. Present only when `status` is `requires_checkout`.
- `object` (`"balance_topup"`, required)
- `livemode` (`boolean`, required)

### BusinessTaxId

- `country` (`string`, required)
- `type` (`string`, required)
- `value` (`string`, required)

### ClaimLink

- `url` (`string`, required)
- `expiresAt` (`string`, required)
- `object` (`"claim_link"`, required)
- `livemode` (`boolean`, required)

### CreatedApiKey

- `id` (`string`, required)
- `name` (`string`, required)
- `apiKey` (`string`, required)
- `prefix` (`string`, required)
- `expiresAt` (`string`, required)
- `createdAt` (`string`, required)
- `object` (`"api_key"`, required)
- `livemode` (`boolean`, required)

### CreatedSubscription

- `id` (`string`, required)
- `customerId` (`string`, required)
- `plan` (`{ id: string; name: string }`, required)
- `name` (`string`, required)
- `description` (`string | null`, required)
- `status` (`SubscriptionStatus`, required)
- `billingInterval` (`BillingInterval | null`, required)
- `trialEndsAt` (`string | null`, required)
- `currentPeriod` (`{ start: string; end: string; daysRemaining: number } | null`, required)
- `cancellation` (`{ scheduledAt: string; reason: string | null; effectiveAt: string } | null`, required)
- `cancelAtPeriodEnd` (`boolean`, required)
- `scheduledPlanChange` (`{ changeType: "plan_downgrade" | "interval_change"; newPlanId: string | null; newPlanName: string | null; newBillingInterval: string | null; scheduledFor: string } | null`, required)
- `startDate` (`string`, required)
- `endDate` (`string | null`, required)
- `billingDayOfMonth` (`number | null`, required)
- `nextBillingDate` (`string | null`, required)
- `checkoutUrl` (`string | null`, required)
- `hasPaymentMethod` (`boolean`, required) — Whether Commet can charge this subscription on its own at its next charge (the trial end or the renewal). A trial that started without a payment method reports false until the customer adds one for this subscription; a payment method saved for another subscription does not count. A subscription on a free plan reports false.
- `createdAt` (`string`, required)
- `updatedAt` (`string`, required)
- `planVersion` (`{ id: string; label: string } | null`, required) — The plan version whose terms the subscription has now. It keeps paying and receiving everything from this version until it is moved.
- `offerApplications` (`Array<SubscriptionOfferApplication>`, required)
- `pause` (`{ status: "scheduled"; mode: "period_end"; requestedAt: string; effectiveAt: string; resumeAt: string | null } | { status: "active"; mode: "immediate" | "period_end"; requestedAt: string; effectiveAt: string; resumeAt: string | null } | null`, required)
- `checkoutProvider` (`PaymentProvider | null`, required) — Payment provider resolved for this checkout when the subscription response was created. This is an informational snapshot and may differ when the checkout is loaded if its country or the organization's routing changes.
- `priceId` (`string | null`, required)
- `object` (`"subscription"`, required)
- `livemode` (`boolean`, required)

### CreatedWebhook

- `id` (`string`, required)
- `url` (`string`, required)
- `events` (`Array<string>`, required)
- `description` (`string | null`, required)
- `isActive` (`boolean`, required)
- `apiVersion` (`string | null`, required)
- `createdAt` (`string`, required)
- `secretKey` (`string`, required)
- `object` (`"webhook"`, required)
- `livemode` (`boolean`, required)

### CreditGrant

- `credits` (`number`, required)
- `status` (`"succeeded" | "processing" | "requires_checkout"`, required) — `succeeded` when the payment was confirmed and the credits were added. `processing` when the payment method confirms later: the credits are added once the payment is confirmed, and nothing is added if it is declined. `requires_checkout` when `successUrl` was sent and the subscription has no saved payment method or the saved one was declined: the credits are added once the customer pays at `checkoutUrl`.
- `checkoutUrl` (`string`, optional) — Hosted checkout where the customer pays the purchase and saves the payment method. Present only when `status` is `requires_checkout`.
- `object` (`"credit_grant"`, required)
- `livemode` (`boolean`, required)

### CreditPackListItem

- `id` (`string`, required)
- `name` (`string`, required)
- `description` (`string | null`, required)
- `credits` (`number`, required)
- `price` (`number`, required)
- `planIds` (`Array<string>`, required) — Plans that sell the credit pack.
- `currency` (`string`, required)
- `object` (`"credit_pack"`, required)
- `livemode` (`boolean`, required)

### Customer

- `id` (`string`, required)
- `externalId` (`string | null`, required)
- `fullName` (`string | null`, required)
- `email` (`string`, required)
- `taxDocument` (`string | null`, required)
- `documentType` (`string | null`, required)
- `businessTaxId` (`BusinessTaxId | null`, required)
- `timezone` (`string | null`, required)
- `metadata` (`Record<string, unknown> | null`, required)
- `createdAt` (`string`, required)
- `updatedAt` (`string`, required)
- `object` (`"customer"`, required)
- `livemode` (`boolean`, required)

### CustomerBatch

- `successful` (`Array<{ id: string; externalId: string | null; email: string }>`, required)
- `failed` (`Array<{ index: number; error: string; data: { id?: string; externalId?: string; email: string; fullName?: string | null; taxDocument?: string | null; businessTaxId?: string; timezone?: string; metadata?: Record<string, unknown> | null; address?: { line1: string; line2?: string; city: string; state?: string; postalCode: string; country: string; region?: string } } }>`, required)
- `object` (`"customer_batch"`, required)
- `livemode` (`boolean`, required)

### CustomerCredit

- `id` (`string`, required)
- `amount` (`number`, required) — Original grant amount in the currency's smallest unit.
- `appliedAmount` (`number`, required)
- `reversedAmount` (`number`, required)
- `revokedAmount` (`number`, required)
- `remainingAmount` (`number`, required)
- `currency` (`string`, required)
- `reason` (`string`, required)
- `source` (`"dashboard" | "api" | "plan_change" | "migration"`, required)
- `expiresAt` (`string | null`, required)
- `createdAt` (`string`, required)
- `object` (`"customer_credit"`, required)
- `livemode` (`boolean`, required)

### CustomerCreditRevocation

- `id` (`string`, required)
- `remainingAmount` (`number`, required)
- `revokedAmount` (`number`, required)
- `currency` (`string`, required)
- `object` (`"customer_credit"`, required)
- `livemode` (`boolean`, required)

### DeletedObject

- `id` (`string`, required)
- `deleted` (`true`, required)
- `object` (`string`, required)
- `livemode` (`boolean`, required)

### DeletedOffer

- `deleted` (`true`, required)
- `object` (`"offer"`, required)
- `livemode` (`boolean`, required)

### DeletedPlanRegionalPricing

- `deleted` (`true`, required)
- `object` (`"plan_regional_pricing"`, required)
- `livemode` (`boolean`, required)

### DeletedSubscriptionAddon

- `id` (`string`, required)
- `status` (`"inactive"`, required)
- `deactivatedAt` (`string | null`, required)
- `object` (`"subscription_addon"`, required)
- `livemode` (`boolean`, required)

### Feature

- `id` (`string`, required)
- `name` (`string`, required)
- `code` (`string`, required)
- `type` (`FeatureType`, required)
- `description` (`string | null`, required)
- `unitName` (`string | null`, required)
- `createdAt` (`string`, required)
- `updatedAt` (`string`, required)
- `object` (`"feature"`, required)
- `livemode` (`boolean`, required)

### FeatureAccess

Variants:

- `{ code: string; name: string; unitName: string | null; allowed: boolean; type: "boolean"; enabled: boolean; baseAccess?: { enabled: boolean } | null; object: "feature_access"; livemode: boolean }`
- `{ code: string; name: string; unitName: string | null; allowed: boolean; type: "usage"; consumption: { model: "metered"; period: { start: string; end: string }; unitsUsed: number; includedUnits: number; remainingUnits?: number; unlimited: boolean; overage: { enabled: boolean; units: number; unitPrice?: { amount: number; currency: string; scale: 10000 } } } | { model: "credits"; period: { start: string; end: string }; unitsUsed: number; creditsPerUnit: number; creditsConsumed: number; unlimited: boolean; availableUnits?: number } | { model: "balance"; period: { start: string; end: string }; unitsUsed: number; spent: { amount: number; currency: string }; unlimited: boolean; availableUnits?: number; unitPrice?: { amount: number; currency: string; scale: 10000 } }; baseAccess?: { includedUnits: number; unlimited: boolean } | null; object: "feature_access"; livemode: boolean }`
- `{ code: string; name: string; unitName: string | null; allowed: boolean; type: "seats"; usage: { period: { start: string; end: string }; unitsUsed: number; includedUnits: number; remainingUnits?: number; unlimited: boolean; overage: { enabled: boolean; units: number; unitPrice?: { amount: number; currency: string; scale: 10000 } } }; baseAccess?: { includedUnits: number; unlimited: boolean } | null; object: "feature_access"; livemode: boolean }`
- `{ code: string; name: string; unitName: string | null; allowed: boolean; type: "quota"; usage: { period: { start: string; end: string }; unitsUsed: number; includedUnits: number; remainingUnits?: number; unlimited: boolean; overage: { enabled: boolean; units: number; unitPrice?: { amount: number; currency: string; scale: 10000 } }; billedUnits: number }; baseAccess?: { includedUnits: number; unlimited: boolean } | null; object: "feature_access"; livemode: boolean }`

### FeatureAccessFallback

What the SDK returns in place of FeatureAccess when Commet does not answer: a 5xx, a timeout or a network error after the SDK's retries. Access is granted so an outage never blocks your product.

- `allowed` (`true`, required) — Always true: the SDK grants access while Commet does not answer.
- `fallback` (`true`, required) — Always true: the SDK built this answer because Commet did not answer.
- `code` (`string`, required) — The code the call sent.

### Invoice

- `id` (`string`, required)
- `customerId` (`string`, required)
- `subscriptionId` (`string | null`, required)
- `invoiceNumber` (`string`, required)
- `status` (`"draft" | "outstanding" | "paid" | "void" | "uncollectible"`, required)
- `invoiceType` (`InvoiceType`, required)
- `currency` (`string`, required)
- `subtotal` (`number`, required)
- `discountAmount` (`number`, required)
- `taxAmount` (`number`, required)
- `total` (`number`, required)
- `periodStart` (`string`, required)
- `periodEnd` (`string`, required)
- `issueDate` (`string`, required)
- `dueDate` (`string`, required)
- `memo` (`string | null`, required)
- `metadata` (`Record<string, unknown>`, required)
- `createdAt` (`string`, required)
- `updatedAt` (`string`, required)
- `creditApplied` (`number`, required)
- `planName` (`string | null`, required)
- `poNumber` (`string | null`, required)
- `reference` (`string | null`, required)
- `lineItems` (`Array<{ lineType: "plan_base" | "feature_overage" | "feature_seats" | "feature_quota" | "discount" | "promo_code_discount" | "credit" | "balance_overage" | "addon_base" | "one_time" | "prepaid_period"; featureName: string | null; description: string; quantity: number; unitAmount: number; amount: number; includedAmount: number | null; usedAmount: number | null; overageAmount: number | null; discountType: string | null; discountValue: number | null; discountName: string | null; chargeType: "standard" | "advance" | "true_up" }>`, required)
- `object` (`"invoice"`, required)
- `livemode` (`boolean`, required)

### InvoiceDownload

- `url` (`string`, required)
- `expiresAt` (`string`, required)
- `object` (`"invoice_download_link"`, required)
- `livemode` (`boolean`, required)

### InvoiceListItem

- `id` (`string`, required)
- `customerId` (`string`, required)
- `subscriptionId` (`string | null`, required)
- `invoiceNumber` (`string`, required)
- `status` (`"draft" | "outstanding" | "paid" | "void" | "uncollectible"`, required)
- `invoiceType` (`InvoiceType`, required)
- `currency` (`string`, required)
- `subtotal` (`number`, required)
- `discountAmount` (`number`, required)
- `taxAmount` (`number`, required)
- `total` (`number`, required)
- `periodStart` (`string`, required)
- `periodEnd` (`string`, required)
- `issueDate` (`string`, required)
- `dueDate` (`string`, required)
- `memo` (`string | null`, required)
- `metadata` (`Record<string, unknown>`, required)
- `createdAt` (`string`, required)
- `updatedAt` (`string`, required)
- `object` (`"invoice"`, required)
- `livemode` (`boolean`, required)

### KeptOnVersion

- `subscriptionId` (`string`, required)
- `keptOnVersion` (`true`, required)
- `object` (`"kept_on_version"`, required)
- `livemode` (`boolean`, required)

### ManagedBy

Variants:

- `"dub"`
- `null`

### Market

- `id` (`string`, required)
- `name` (`string`, required)
- `countryCodes` (`Array<string>`, required)
- `metadata` (`Record<string, unknown>`, required)
- `createdAt` (`string`, required)
- `updatedAt` (`string`, required)
- `object` (`"market"`, required)
- `livemode` (`boolean`, required)

### Offer

- `id` (`string`, required)
- `name` (`string`, required)
- `phases` (`Array<{ type: "percentage"; durationCycles: number | null; durationInterval: "weekly" | "monthly" | "quarterly" | "semiannual" | "yearly" | null; percentage: number } | { type: "amount_off"; durationCycles: number | null; durationInterval: "weekly" | "monthly" | "quarterly" | "semiannual" | "yearly" | null; amounts: Array<{ currency: string; amount: number }> } | { type: "fixed_price"; durationCycles: number | null; durationInterval: "weekly" | "monthly" | "quarterly" | "semiannual" | "yearly" | null; prices: Array<{ currency: string; amount: number }> }>`, required)
- `metadata` (`Record<string, unknown>`, required)
- `startsAt` (`string | null`, required)
- `endsAt` (`string | null`, required)
- `active` (`boolean`, required)
- `planIds` (`Array<string>`, required) — Plans the offer is limited to. Empty when it applies to any plan.
- `billingInterval` (`"weekly" | "monthly" | "quarterly" | "semiannual" | "yearly" | "one_time" | null`, required) — Billing interval the offer is limited to. Null when it applies to any interval.
- `managedBy` (`ManagedBy`, required) — Integration that manages this record, or null when the merchant does. While an integration manages it, its terms change only in that integration and edits answer 409 managed_by_integration.
- `createdAt` (`string`, required)
- `updatedAt` (`string`, required)
- `object` (`"offer"`, required)
- `livemode` (`boolean`, required)

### Payment

- `paymentContext` (`{ reason: "first_subscription_payment" | "trial_conversion" | "recurring_billing" | "plan_change" | "reactivation" | "subscription_resume" | "one_time_payment" | "overage" | "adjustment" | "addon_activation" | "prepayment"; paymentLinkId: string | null; recovery: { type: "payment_recovery" } | { type: "dunning_retry"; attempt: number; maxAttempts: number } | null } | null`, required) — Charge context captured for new payments. Null for historical payments with no captured context.
- `id` (`string`, required)
- `customerId` (`string | null`, required)
- `kind` (`"link" | "charge"`, required)
- `status` (`"pending" | "processing" | "succeeded" | "requires_action" | "failed" | "canceled"`, required)
- `provider` (`"stripe" | "commet" | "dlocal"`, required)
- `amountSubtotal` (`number`, required)
- `taxAmount` (`number`, required)
- `amountTotal` (`number`, required)
- `currency` (`string`, required)
- `description` (`string`, required)
- `metadata` (`Record<string, unknown> | null`, required)
- `url` (`string | null`, required)
- `expiresAt` (`string | null`, required)
- `createdAt` (`string`, required)
- `updatedAt` (`string`, required)
- `object` (`"payment"`, required)
- `livemode` (`boolean`, required)

### PaymentMethodUpdateCheckout

- `checkoutUrl` (`string`, required)
- `object` (`"checkout_session"`, required)
- `livemode` (`boolean`, required)

### Payout

- `id` (`string`, required)
- `status` (`"pending" | "in_transit" | "paid" | "failed" | "canceled"`, required)
- `amount` (`number`, required)
- `fee` (`number`, required)
- `netAmount` (`number`, required)
- `currency` (`string`, required)
- `description` (`string | null`, required)
- `providerTransferId` (`string`, required)
- `createdAt` (`string`, required)
- `object` (`"payout"`, required)
- `livemode` (`boolean`, required)

### PayoutBankAccount

- `id` (`string`, required)
- `providerExternalAccountId` (`string | null`, required)
- `holderName` (`string`, required)
- `last4` (`string`, required)
- `bankName` (`string | null`, required)
- `country` (`string`, required)
- `currency` (`string`, required)
- `accountType` (`"checking" | "savings" | null`, required)
- `isDefault` (`boolean`, required)
- `status` (`"active" | "errored"`, required)
- `createdAt` (`string`, required)
- `object` (`"payout_bank_account"`, required)
- `livemode` (`boolean`, required)

### Plan

- `id` (`string`, required)
- `name` (`string`, required)
- `code` (`string`, required)
- `description` (`string | null`, required)
- `consumptionModel` (`ConsumptionModel | null`, required)
- `isPublic` (`boolean`, required)
- `isDefault` (`boolean`, required)
- `isFree` (`boolean`, required)
- `blockOnExhaustion` (`boolean | null`, required) — Credits and balance plans: true stops usage when the plan and purchased amounts run out; false lets usage continue and bills the missing amount as overage at the next renewal (credits at the price per credit). Trials and free plans always stop.
- `unusedPlanCredits` (`{ type: "expire" } | { type: "roll_over"; maxPlanCredits: number | null } | null`, required) — Credits plans only; null for other consumption models. What happens to unused plan credits at each reset. Purchased credits never count toward maxPlanCredits and expire only under purchaseExpiry.
- `unlimitedPlanCredits` (`boolean | null`, required) — Credits plans only; null for other consumption models. true when the plan credits are unlimited: usage never spends them and only planCreditLimit caps it.
- `planCreditLimit` (`{ credits: number; interval: "day" | "week" } | null`, required) — Credits plans only. The most plan credits a subscription spends per day or per week; null means no limit.
- `unusedPlanBalance` (`{ type: "expire" } | { type: "roll_over"; maxPlanBalance: number | null } | null`, required) — Balance plans only; null for other consumption models. What happens to unused plan balance at each reset. Purchased balance never counts toward maxPlanBalance and expires only under purchaseExpiry.
- `unlimitedPlanBalance` (`boolean | null`, required) — Balance plans only; null for other consumption models. true when the plan balance is unlimited: usage never spends it and only planBalanceLimit caps it.
- `planBalanceLimit` (`{ amount: number; interval: "day" | "week" } | null`, required) — Balance plans only. The most plan balance a subscription spends per day or per week, in USD cents; null means no limit.
- `purchaseExpiry` (`{ count: number; interval: "month" } | null`, required) — Credits and balance plans. How long after each purchase the purchased credits or loaded balance expire; null means they never expire.
- `sortOrder` (`number`, required)
- `planGroupId` (`string | null`, required)
- `metadata` (`Record<string, unknown> | null`, required)
- `createdAt` (`string`, required)
- `updatedAt` (`string`, required)
- `features` (`Array<{ code: string; name: string; type: FeatureType; unitName: string | null; enabled: boolean; includedAmount: number | null; unlimited: boolean; overage: { enabled: boolean; model: "per_unit" | null; unitPrice: number | null } | null; regionalPrices: Array<{ currency: string; overageUnitPrice: number | null; autoSynced: boolean }> }>`, required)
- `prices` (`Array<{ id: string; billingInterval: BillingInterval; price: number; isDefault: boolean; trialDays: number; trialRequiresPaymentMethod: boolean | null; includedBalance: number | null; includedCredits: number | null; offerId: string | null; inheritsFromPriceId: string | null; metadata: Record<string, unknown>; marketPrices: Array<{ marketGroupId: string; currency: string; price: number }>; regionalPrices: Array<{ currency: string; price: number; includedBalance: number | null; autoSynced: boolean }> }>`, required)
- `exchangeRates` (`Array<{ currency: string; exchangeRate: number }>`, required)
- `countries` (`Array<{ country: string; currency: string; prices: Array<{ billingInterval: BillingInterval; price: number; manual: boolean }>; addons: Array<{ addonId: string; price: number; manual: boolean }>; creditPacks: Array<{ creditPackId: string; price: number; manual: boolean }> }>`, required) — Countries with their own currency or prices in the current version. Buyers from any other country pay the USD prices.
- `object` (`"plan"`, required)
- `livemode` (`boolean`, required)

### PlanChange

Variants:

- `{ outcome: "requires_checkout"; requiresCheckout: true; checkoutUrl: string; offerApplication?: { id: string; offerId: string; name: string; currency: string; subtotal: number; discountAmount: number; total: number; phases: Array<{ type: "free_trial"; durationDays: number; startsAt: string | null; endsAt: string | null } | { type: "percentage"; durationCycles: number | null; durationInterval: "weekly" | "monthly" | "quarterly" | "semiannual" | "yearly" | null; startsAt: string | null; endsAt: string | null; percentage: number } | { type: "amount_off"; durationCycles: number | null; durationInterval: "weekly" | "monthly" | "quarterly" | "semiannual" | "yearly" | null; startsAt: string | null; endsAt: string | null; amount: number } | { type: "fixed_price"; durationCycles: number | null; durationInterval: "weekly" | "monthly" | "quarterly" | "semiannual" | "yearly" | null; startsAt: string | null; endsAt: string | null; price: number }>; appliesTo: { type: "plan_price"; id: string } | { type: "addon"; id: string } | { type: "credit_pack"; id: string } }; object: "plan_change"; livemode: boolean }`
- `{ outcome: "scheduled"; id: string; scheduled: true; scheduledFor: string; changeType: "subscription.plan_downgrade" | "subscription.interval_change" | "subscription.cancel"; customerId: string; newPlanId?: string; newPlanName?: string; newBillingInterval?: string; seatLimitWarning?: { featureCode: string; featureName: string; currentSeats: number; included: number; newPlanName: string; effectiveDate: string }; object: "plan_change"; livemode: boolean }`
- `{ outcome: "completed"; id: string; scheduled: false; customerId: string; previousPlan: { id: string; name: string }; currentPlan: { id: string; name: string; price: number }; billingInterval: string; billing: { credit: number; creditsApplied: number; charge: number; taxAmount: number; netAmount: number; totalCharged: number; remainingCreditBalance: number }; invoiceId?: string; offerApplication?: { id: string; offerId: string; name: string; currency: string; subtotal: number; discountAmount: number; total: number; phases: Array<{ type: "free_trial"; durationDays: number; startsAt: string | null; endsAt: string | null } | { type: "percentage"; durationCycles: number | null; durationInterval: "weekly" | "monthly" | "quarterly" | "semiannual" | "yearly" | null; startsAt: string | null; endsAt: string | null; percentage: number } | { type: "amount_off"; durationCycles: number | null; durationInterval: "weekly" | "monthly" | "quarterly" | "semiannual" | "yearly" | null; startsAt: string | null; endsAt: string | null; amount: number } | { type: "fixed_price"; durationCycles: number | null; durationInterval: "weekly" | "monthly" | "quarterly" | "semiannual" | "yearly" | null; startsAt: string | null; endsAt: string | null; price: number }>; appliesTo: { type: "plan_price"; id: string } | { type: "addon"; id: string } | { type: "credit_pack"; id: string } }; object: "plan_change"; livemode: boolean }`
- `{ outcome: "processing"; invoiceId: string; object: "plan_change"; livemode: boolean }`

### PlanDraft

- `id` (`string`, required) — Public plan draft ID.
- `fromVersionId` (`string`, required) — The version the draft started from.
- `changes` (`Array<{ key: string; section: string; country: string | null; label: string; before: string | null; after: string | null }>`, required) — What the draft changes against the version it started from.
- `createdAt` (`string`, required)
- `updatedAt` (`string`, required)
- `object` (`"plan_draft"`, required)
- `livemode` (`boolean`, required)

### PlanDraftPublication

- `preview` (`boolean`, required)
- `version` (`{ id: string; label: string; number: number | null; experiment: { code: string; version: number } | null; isCurrent: boolean; parentVersionId: string | null; subscriptionCount: number; maxPlanCredits: number | null; maxPlanBalance: number | null; prices: Array<{ id: string; billingInterval: "weekly" | "monthly" | "quarterly" | "semiannual" | "yearly" | "one_time"; price: number; includedCredits: number | null; includedBalance: number | null; regionalPrices: Array<{ currency: string; price: number; includedBalance: number | null }> }>; createdAt: string } | null`, required) — The published version. Null for a preview.
- `moveId` (`string | null`, required) — The move of subscribers, if any.
- `subscribers` (`{ moving: number; keptOnVersion: number; needsAChange: number; leftOut: Array<{ subscriptionId: string; code: string; message: string }> } | null`, required)
- `object` (`"plan_draft_publication"`, required)
- `livemode` (`boolean`, required)

### PlanExperiment

- `id` (`string`, required) — Public plan experiment ID.
- `code` (`string`, required) — The code to sell it with as planCode, such as pro:price-test. It always sells the experiment's latest version while running, and the plan's current version once closed.
- `status` (`"running" | "won" | "archived"`, required) — running sells its latest version; won became the plan's current version; archived stopped selling.
- `startedFromVersionId` (`string`, required) — The plan's version that was current when it started.
- `latestVersionId` (`string`, required) — Its latest version.
- `sellsVersionId` (`string`, required) — The version its code sells to new buyers today.
- `subscriptionCount` (`number`, required) — Active, trialing, past due and paused subscriptions on its versions.
- `createdAt` (`string`, required)
- `closedAt` (`string | null`, required)
- `object` (`"plan_experiment"`, required)
- `livemode` (`boolean`, required)

### PlanExperimentArchive

- `experiment` (`{ id: string; code: string; status: "running" | "won" | "archived"; startedFromVersionId: string; latestVersionId: string; sellsVersionId: string; subscriptionCount: number; createdAt: string; closedAt: string | null }`, required)
- `moveId` (`string | null`, required) — The move of its subscribers, or null when they stay.
- `object` (`"plan_experiment_archive"`, required)
- `livemode` (`boolean`, required)

### PlanFeature

- `planId` (`string`, required)
- `featureId` (`string`, required)
- `enabled` (`boolean`, required)
- `includedAmount` (`number`, required)
- `unlimited` (`boolean`, required)
- `overage` (`{ enabled: boolean; unitPrice: number }`, required)
- `creditsPerUnit` (`number | null`, required)
- `pricingMode` (`"fixed" | "ai_model"`, required)
- `margin` (`number | null`, required)
- `object` (`"plan_feature"`, required)
- `livemode` (`boolean`, required)

### PlanGrant

- `id` (`string`, required)
- `customerId` (`string`, required)
- `subscriptionId` (`string`, required)
- `basePlanId` (`string`, required)
- `planId` (`string`, required)
- `planReleaseId` (`string`, required)
- `status` (`"active" | "expired" | "revoked"`, required)
- `duration` (`"cycles" | "until_date" | "until_revoked"`, required)
- `durationCycles` (`number | null`, required)
- `startsAt` (`string`, required)
- `expiresAt` (`string | null`, required)
- `reason` (`string`, required)
- `source` (`"dashboard" | "api"`, required)
- `revokedAt` (`string | null`, required)
- `createdAt` (`string`, required)
- `updatedAt` (`string`, required)
- `events` (`Array<{ id: string; type: "created" | "updated" | "expired" | "revoked"; reason: string; source: "dashboard" | "api" | "system"; previousExpiresAt: string | null; expiresAt: string | null; duration: "cycles" | "until_date" | "until_revoked" | null; durationCycles: number | null; requestedExpiresAt: string | null; createdAt: string }>`, required)
- `object` (`"plan_grant"`, required)
- `livemode` (`boolean`, required)

### PlanGroup

- `id` (`string`, required)
- `name` (`string`, required)
- `description` (`string | null`, required)
- `isPublic` (`boolean`, required)
- `createdAt` (`string`, required)
- `updatedAt` (`string`, required)
- `object` (`"plan_group"`, required)
- `livemode` (`boolean`, required)

### PlanGroupDetail

- `id` (`string`, required)
- `name` (`string`, required)
- `description` (`string | null`, required)
- `isPublic` (`boolean`, required)
- `createdAt` (`string`, required)
- `updatedAt` (`string`, required)
- `plans` (`Array<{ id: string; name: string; sortOrder: number }>`, required)
- `object` (`"plan_group"`, required)
- `livemode` (`boolean`, required)

### PlanMove

- `id` (`string | null`, required) — Public move ID. Null for a preview, which records nothing.
- `toVersionId` (`string`, required)
- `fromVersionIds` (`Array<string>`, required) — The versions its subscribers are moving from.
- `effective` (`"now" | "period_end"`, required)
- `preview` (`boolean`, required)
- `status` (`"checking" | "blocked" | "checked" | "moving" | "completed" | "canceled"`, required) — checked is a preview where everyone fits; moving while subscribers wait for their move; completed once every move ran; canceled after it was canceled.
- `counts` (`{ moving: number; moved: number; needsAChange: number; leftOut: number; canceled: number; keptOnVersion: number }`, required)
- `subscriptions` (`Array<{ subscriptionId: string; status: "moving" | "moved" | "needs_a_change" | "left_out" | "canceled" | "kept_on_version"; code: string | null; message: string | null }>`, required)
- `createdAt` (`string | null`, required)
- `completedAt` (`string | null`, required)
- `canceledAt` (`string | null`, required)
- `object` (`"plan_move"`, required)
- `livemode` (`boolean`, required)

### PlanPrice

- `id` (`string`, required) — Public plan price ID.
- `planId` (`string`, required)
- `billingInterval` (`BillingInterval`, required)
- `price` (`number`, required) — Price in the currency's minor unit (for example, cents for USD).
- `isDefault` (`boolean`, required)
- `trialDays` (`number`, required)
- `trialRequiresPaymentMethod` (`boolean | null`, required) — Whether the price's free trial needs a payment method to start. When false, a new subscription starts trialing right away without checkout; without a payment method added by the trial end, the customer moves to the plan group's default plan, or the subscription is canceled when there is none. Null when the price has no trial.
- `includedBalance` (`number | null`, required)
- `includedCredits` (`number | null`, required)
- `offerId` (`string | null`, required) — Automatic introductory offer for this price.
- `inheritsFromPriceId` (`string | null`, required) — Deprecated. Always null.
- `metadata` (`Record<string, unknown>`, required) — Application metadata. Variant display names may use metadata.name.
- `marketPrices` (`Array<{ marketGroupId: string; currency: string; price: number }>`, required) — Deprecated. Always empty.
- `createdAt` (`string`, required)
- `updatedAt` (`string`, required)
- `object` (`"plan_price"`, required)
- `livemode` (`boolean`, required)

### PlanRegionalPricing

- `priceId` (`string`, required)
- `overrides` (`Array<{ currency: string; price: number; includedBalance?: number }>`, required)
- `object` (`"plan_regional_pricing"`, required)
- `livemode` (`boolean`, required)

### PlanRegionalPricingResult

- `planId` (`string`, required)
- `currency` (`string`, required)
- `exchangeRate` (`number`, required)
- `pricesConfigured` (`number`, required)
- `featuresConfigured` (`number`, required)
- `object` (`"plan_regional_pricing"`, required)
- `livemode` (`boolean`, required)

### PlanVersion

- `id` (`string`, required) — Public plan version ID.
- `label` (`string`, required) — The plan's versions are numbered 1, 2, 3; an experiment's own versions read with its code, such as price-test 2.
- `number` (`number | null`, required) — The plan's version number. Null for a version that only belongs to an experiment; an experiment version made current takes the next number.
- `experiment` (`{ code: string; version: number } | null`, required) — The experiment this version belongs to, if any.
- `isCurrent` (`boolean`, required) — Whether new buyers get this version.
- `parentVersionId` (`string | null`, required) — The version this one was created from.
- `subscriptionCount` (`number`, required) — Active, trialing, past due and paused subscriptions on it.
- `maxPlanCredits` (`number | null`, required)
- `maxPlanBalance` (`number | null`, required)
- `prices` (`Array<{ id: string; billingInterval: "weekly" | "monthly" | "quarterly" | "semiannual" | "yearly" | "one_time"; price: number; includedCredits: number | null; includedBalance: number | null; regionalPrices: Array<{ currency: string; price: number; includedBalance: number | null }> }>`, required)
- `createdAt` (`string`, required)
- `object` (`"plan_version"`, required)
- `livemode` (`boolean`, required)

### PlanVersionComparison

- `versionId` (`string`, required) — The version the changes start from.
- `againstVersionId` (`string`, required) — The version they end at.
- `changes` (`Array<{ key: string; section: string; country: string | null; label: string; before: string | null; after: string | null }>`, required) — Every term that differs, the plan's first and then each country.
- `object` (`"plan_version_comparison"`, required)
- `livemode` (`boolean`, required)

### PortalAccess

- `portalUrl` (`string`, required)
- `object` (`"portal_session"`, required)
- `livemode` (`boolean`, required)

### PrepaidPeriodsCheckout

- `checkoutUrl` (`string`, required)
- `object` (`"checkout_session"`, required)
- `livemode` (`boolean`, required)

### PreviewChange

- `currency` (`string`, required)
- `currentPlanCredit` (`number`, required)
- `newPlanCharge` (`number`, required)
- `currentPlanOverage` (`number`, optional) — Extra usage of the current plan that the change charges. Returned when effective is now.
- `newPlanExtraSeats` (`number`, optional) — Seats above the new plan's included amount that the change charges. Returned when effective is now.
- `estimatedTotal` (`number`, required) — Amount before taxes and customer credit. With effective now it is newPlanCharge plus currentPlanOverage and newPlanExtraSeats, minus currentPlanCredit, and never below 0. Without effective it leaves out the extra usage and the extra seats.
- `effectiveDate` (`string`, required)
- `daysRemaining` (`number`, required)
- `totalDays` (`number`, required)
- `isUpgrade` (`boolean`, required)
- `deactivatedAddons` (`Array<{ addonId: string; name: string }>`, required) — Active add-ons that the version the change moves the subscription to does not sell. The change deactivates them when it applies.
- `offerApplication` (`{ id: string; offerId: string; name: string; currency: string; subtotal: number; discountAmount: number; total: number; phases: Array<{ type: "free_trial"; durationDays: number; startsAt: string | null; endsAt: string | null } | { type: "percentage"; durationCycles: number | null; durationInterval: "weekly" | "monthly" | "quarterly" | "semiannual" | "yearly" | null; startsAt: string | null; endsAt: string | null; percentage: number } | { type: "amount_off"; durationCycles: number | null; durationInterval: "weekly" | "monthly" | "quarterly" | "semiannual" | "yearly" | null; startsAt: string | null; endsAt: string | null; amount: number } | { type: "fixed_price"; durationCycles: number | null; durationInterval: "weekly" | "monthly" | "quarterly" | "semiannual" | "yearly" | null; startsAt: string | null; endsAt: string | null; price: number }>; appliesTo: { type: "plan_price"; id: string } | { type: "addon"; id: string } | { type: "credit_pack"; id: string } }`, optional)
- `object` (`"plan_change_preview"`, required)
- `livemode` (`boolean`, required)

### PromoCode

- `id` (`string`, required)
- `code` (`string`, required)
- `offerId` (`string`, required)
- `billingInterval` (`BillingInterval | null`, required)
- `maxRedemptions` (`number | null`, required)
- `expiresAt` (`string | null`, required)
- `isActive` (`boolean`, required)
- `redemptionCount` (`number`, required)
- `firstPurchaseOnly` (`boolean`, required) — Whether the code only applies to a customer's first purchase: one with no paid invoice above zero and no paid subscription.
- `managedBy` (`ManagedBy`, required) — Integration that manages this record, or null when the merchant does. While an integration manages it, its terms change only in that integration and edits answer 409 managed_by_integration.
- `createdAt` (`string`, required)
- `updatedAt` (`string`, required)
- `object` (`"promo_code"`, required)
- `livemode` (`boolean`, required)

### ReactivatedSubscription

- `subscriptionId` (`string`, required)
- `invoiceId` (`string`, required)
- `status` (`"processing" | "succeeded"`, required)
- `offerApplication` (`{ id: string; offerId: string; name: string; currency: string; subtotal: number; discountAmount: number; total: number; phases: Array<{ type: "free_trial"; durationDays: number; startsAt: string | null; endsAt: string | null } | { type: "percentage"; durationCycles: number | null; durationInterval: "weekly" | "monthly" | "quarterly" | "semiannual" | "yearly" | null; startsAt: string | null; endsAt: string | null; percentage: number } | { type: "amount_off"; durationCycles: number | null; durationInterval: "weekly" | "monthly" | "quarterly" | "semiannual" | "yearly" | null; startsAt: string | null; endsAt: string | null; amount: number } | { type: "fixed_price"; durationCycles: number | null; durationInterval: "weekly" | "monthly" | "quarterly" | "semiannual" | "yearly" | null; startsAt: string | null; endsAt: string | null; price: number }>; appliesTo: { type: "plan_price"; id: string } | { type: "addon"; id: string } | { type: "credit_pack"; id: string } }`, optional)
- `object` (`"subscription_reactivation"`, required)
- `livemode` (`boolean`, required)

### RecoveryLink

- `url` (`string`, required)
- `token` (`string`, required)
- `object` (`"recovery_link"`, required)
- `livemode` (`boolean`, required)

### Refund

- `id` (`string`, required)
- `transactionId` (`string`, required)
- `amount` (`number`, required)
- `currency` (`string`, required)
- `chargeId` (`string | null`, required)
- `status` (`"pending" | "requires_action" | "succeeded" | "failed" | "canceled"`, required)
- `reason` (`"duplicate" | "fraudulent" | "requested_by_customer" | null`, required)
- `object` (`"refund"`, required)
- `livemode` (`boolean`, required)

### RemovedPlanFeature

- `id` (`string`, required)
- `removed` (`true`, required)
- `object` (`"plan_feature"`, required)
- `livemode` (`boolean`, required)

### RemovedPlanFromGroup

- `id` (`string`, required)
- `removed` (`boolean`, required)
- `object` (`"plan_group_membership"`, required)
- `livemode` (`boolean`, required)

### ReorderedPlans

- `reordered` (`boolean`, required)
- `object` (`"plan_group_order"`, required)
- `livemode` (`boolean`, required)

### SeatBalance

- `current` (`number`, required)
- `asOf` (`string`, required)
- `object` (`"seat_balance"`, required)
- `livemode` (`boolean`, required)

### SeatBalanceCollection

- `balances` (`Record<string, { current: number; asOf: string }>`, required)
- `object` (`"seat_balance_collection"`, required)
- `livemode` (`boolean`, required)

### SeatEvent

- `id` (`string`, required)
- `customerId` (`string`, required)
- `featureCode` (`string`, required)
- `previousBalance` (`number`, required)
- `newBalance` (`number`, required)
- `ts` (`string`, required)
- `createdAt` (`string`, required)
- `object` (`"seat_event"`, required)
- `livemode` (`boolean`, required)

### SentInvoice

- `sent` (`boolean`, required)
- `sentAt` (`string`, required)
- `object` (`"invoice_delivery"`, required)
- `livemode` (`boolean`, required)

### SubscriberNeedingAChange

- `subscriptionId` (`string`, required)
- `moveId` (`string`, required) — The move it could not complete.
- `fromVersionId` (`string`, required) — The version it stays on.
- `toVersionId` (`string`, required) — The version it could not move to.
- `code` (`string`, required) — Why it could not move.
- `message` (`string`, required)
- `object` (`"subscriber_needing_a_change"`, required)
- `livemode` (`boolean`, required)

### Subscription

- `id` (`string`, required)
- `customerId` (`string`, required)
- `plan` (`{ id: string; name: string; basePrice: number }`, required)
- `name` (`string`, required)
- `description` (`string | null`, required)
- `status` (`SubscriptionStatus`, required)
- `billingInterval` (`BillingInterval | null`, required)
- `trialEndsAt` (`string | null`, required)
- `currentPeriod` (`{ start: string; end: string; daysRemaining: number } | null`, required)
- `cancellation` (`{ scheduledAt: string; reason: string | null; effectiveAt: string } | null`, required)
- `cancelAtPeriodEnd` (`boolean`, required)
- `scheduledPlanChange` (`{ changeType: "plan_downgrade" | "interval_change"; newPlanId: string | null; newPlanName: string | null; newBillingInterval: string | null; scheduledFor: string } | null`, required)
- `startDate` (`string`, required)
- `endDate` (`string | null`, required)
- `billingDayOfMonth` (`number | null`, required)
- `nextBillingDate` (`string | null`, required)
- `checkoutUrl` (`string | null`, required)
- `hasPaymentMethod` (`boolean`, required) — Whether Commet can charge this subscription on its own at its next charge (the trial end or the renewal). A trial that started without a payment method reports false until the customer adds one for this subscription; a payment method saved for another subscription does not count. A subscription on a free plan reports false.
- `createdAt` (`string`, required)
- `updatedAt` (`string`, required)
- `planVersion` (`{ id: string; label: string } | null`, required) — The plan version whose terms the subscription has now. It keeps paying and receiving everything from this version until it is moved.
- `offerApplications` (`Array<SubscriptionOfferApplication>`, required)
- `pause` (`{ status: "scheduled"; mode: "period_end"; requestedAt: string; effectiveAt: string; resumeAt: string | null } | { status: "active"; mode: "immediate" | "period_end"; requestedAt: string; effectiveAt: string; resumeAt: string | null } | null`, required)
- `scheduledVersionChange` (`{ planVersionId: string; label: string; effectiveAt: string; currency: string } | null`, required) — A move to another version of the plan pending for the next renewal.
- `planGrant` (`{ id: string; plan: { id: string; name: string }; expiresAt: string | null }`, optional)
- `consumptionModel` (`ConsumptionModel | null`, required)
- `features` (`Array<{ code: string; name: string; type: "boolean"; enabled: boolean; baseAccess?: { enabled: boolean } | null } | { code: string; name: string; type: "usage"; usage?: { current: number; included: number; overageQuantity: number; overageUnitPrice?: number; unlimited?: boolean }; baseAccess?: { included: number; unlimited: boolean } | null } | { code: string; name: string; type: "seats"; usage: { current: number; included: number; overageQuantity: number; overageUnitPrice?: number; unlimited?: boolean }; baseAccess?: { included: number; unlimited: boolean } | null } | { code: string; name: string; type: "quota"; usage?: { current: number; included: number; overageQuantity: number; overageUnitPrice?: number; unlimited?: boolean }; baseAccess?: { included: number; unlimited: boolean } | null }>`, required)
- `credits` (`{ unlimited: boolean; remaining?: number; included: number; purchased: number; nextExpiration: { amount: number; expiresAt: string } | null; plan?: number; total?: number } | null`, required)
- `balance` (`{ unlimited: boolean; remaining?: number; included: number; currency: string; plan?: number; purchased: number; nextExpiration: { amount: number; expiresAt: string } | null; total?: number } | null`, required)
- `priceId` (`string | null`, required)
- `object` (`"subscription"`, required)
- `livemode` (`boolean`, required)

### SubscriptionAddon

- `addonId` (`string`, required)
- `status` (`"active" | "processing" | "requires_checkout"`, required) — `active` when the add-on is active. `processing` when the payment method confirms later: the add-on is activated once the payment is confirmed, and stays inactive if it is declined. `requires_checkout` when `successUrl` was sent and the subscription has no saved payment method or the saved one was declined: the add-on is activated once the customer pays at `checkoutUrl`.
- `proratedCharge` (`number`, required)
- `checkoutUrl` (`string`, optional) — Hosted checkout where the customer pays the purchase and saves the payment method. Present only when `status` is `requires_checkout`.
- `object` (`"subscription_addon"`, required)
- `livemode` (`boolean`, required)

### SubscriptionAutoTopUp

- `enabled` (`boolean`, required) — Whether top-ups run automatically: credits bought on a credits plan, balance added on a balance plan. Always false when the plan does not sell credits or has balance top-ups turned off.
- `threshold` (`number | null`, required) — The available amount at or below which a top-up runs, or null when never configured: credits (plan plus purchased) on a credits plan, minor units of the subscription currency (plan plus purchased balance) on a balance plan.
- `quantity` (`number | null`, required) — Credits each top-up buys on a credits plan, or null when never configured or on a balance plan.
- `amount` (`number | null`, required) — Minor units of the subscription currency each top-up adds on a balance plan, charged plus tax, or null when never configured or on a credits plan.
- `maxPerPeriod` (`number | null`, required) — Maximum top-ups per renewal period, or null when never configured.
- `status` (`"active" | "paused" | "off"`, required) — active tops up when the available amount reaches the threshold; paused stops after three consecutive failed top-ups, or after one whose charge could not be refunded, until the payment method changes, a credit purchase or balance top-up succeeds or it is saved enabled again; off tops up nothing.
- `topUpsThisPeriod` (`number`, required) — Top-ups made in the current renewal period.
- `periodResetsAt` (`string | null`, required) — When the top-up count of the period resets, or null before the subscription starts its first period.
- `lastFailure` (`{ reason: "payment_declined" | "no_payment_method" | "quantity_below_minimum" | "amount_below_minimum" | "purchase_failed"; at: string } | null`, required) — The last top-up that failed, or null when none has failed.
- `object` (`"subscription_auto_top_up"`, required)
- `livemode` (`boolean`, required)

### SubscriptionOfferApplication

- `id` (`string`, required)
- `name` (`string`, required)
- `appliesTo` (`{ type: "plan_price"; id: string } | { type: "addon"; id: string } | { type: "credit_pack"; id: string }`, required)
- `offerId` (`string | null`, required)
- `source` (`"direct" | "introductory" | "promo_code" | "card_promotion" | "custom"`, required)
- `status` (`"quoted" | "applied" | "failed" | "expired"`, required)
- `currency` (`string | null`, required)
- `subtotal` (`number | null`, required)
- `discountAmount` (`number | null`, required)
- `total` (`number | null`, required)
- `phases` (`Array<SubscriptionOfferApplicationPhase>`, required)
- `quotedAt` (`string`, required)
- `expiresAt` (`string | null`, required)
- `appliedAt` (`string | null`, required)

### SubscriptionOfferApplicationPhase

Variants:

- `{ type: "free_trial"; durationDays: number; durationInterval: "weekly" | "monthly" | "quarterly" | "semiannual" | "yearly" | null; startsAt: string | null; endsAt: string | null }`
- `{ type: "percentage"; durationCycles: number | null; durationInterval: "weekly" | "monthly" | "quarterly" | "semiannual" | "yearly" | null; percentage: number; startsAt: string | null; endsAt: string | null }`
- `{ type: "amount_off"; durationCycles: number | null; durationInterval: "weekly" | "monthly" | "quarterly" | "semiannual" | "yearly" | null; amount: number; startsAt: string | null; endsAt: string | null }`
- `{ type: "fixed_price"; durationCycles: number | null; durationInterval: "weekly" | "monthly" | "quarterly" | "semiannual" | "yearly" | null; price: number; startsAt: string | null; endsAt: string | null }`

### SubscriptionResume

- `subscriptionId` (`string`, required)
- `invoiceId` (`string | null`, required)
- `status` (`"processing" | "succeeded"`, required)
- `object` (`"subscription_resume"`, required)
- `livemode` (`boolean`, required)

### SubscriptionSummary

- `id` (`string`, required)
- `customerId` (`string`, required)
- `plan` (`{ id: string; name: string }`, required)
- `name` (`string`, required)
- `description` (`string | null`, required)
- `status` (`SubscriptionStatus`, required)
- `billingInterval` (`BillingInterval | null`, required)
- `trialEndsAt` (`string | null`, required)
- `currentPeriod` (`{ start: string; end: string; daysRemaining: number } | null`, required)
- `cancellation` (`{ scheduledAt: string; reason: string | null; effectiveAt: string } | null`, required)
- `cancelAtPeriodEnd` (`boolean`, required)
- `scheduledPlanChange` (`{ changeType: "plan_downgrade" | "interval_change"; newPlanId: string | null; newPlanName: string | null; newBillingInterval: string | null; scheduledFor: string } | null`, required)
- `startDate` (`string`, required)
- `endDate` (`string | null`, required)
- `billingDayOfMonth` (`number | null`, required)
- `nextBillingDate` (`string | null`, required)
- `checkoutUrl` (`string | null`, required)
- `hasPaymentMethod` (`boolean`, required) — Whether Commet can charge this subscription on its own at its next charge (the trial end or the renewal). A trial that started without a payment method reports false until the customer adds one for this subscription; a payment method saved for another subscription does not count. A subscription on a free plan reports false.
- `createdAt` (`string`, required)
- `updatedAt` (`string`, required)
- `planVersion` (`{ id: string; label: string } | null`, required) — The plan version whose terms the subscription has now. It keeps paying and receiving everything from this version until it is moved.
- `offerApplications` (`Array<SubscriptionOfferApplication>`, required)
- `pause` (`{ status: "scheduled"; mode: "period_end"; requestedAt: string; effectiveAt: string; resumeAt: string | null } | { status: "active"; mode: "immediate" | "period_end"; requestedAt: string; effectiveAt: string; resumeAt: string | null } | null`, required)
- `priceId` (`string | null`, required)
- `object` (`"subscription"`, required)
- `livemode` (`boolean`, required)

### TestClock

- `simulatedTime` (`string | null`, required)
- `isActive` (`boolean`, required)
- `now` (`string`, required)
- `latestRun` (`{ id: string; status: "pending" | "running" | "completed" | "failed"; startedAtTime: string; targetTime: string; estimatedDeadlineCount: number; completedDeadlineCount: number; failedDeadlineCount: number; error: string | null; items: Array<{ kind: "billing_cycle" | "dunning_retry"; status: "pending" | "processing" | "completed" | "failed"; dueAt: string; subscriptionId: string; customerName: string | null; invoiceNumber: string | null; invoiceId: string | null; outcome: string | null; detail: string | null; error: string | null }> } | null`, required)
- `object` (`"test_clock"`, required)
- `livemode` (`boolean`, required)

### TestClockRun

- `id` (`string`, required)
- `status` (`"pending" | "running" | "completed" | "failed"`, required)
- `startedAtTime` (`string`, required)
- `targetTime` (`string`, required)
- `estimatedDeadlineCount` (`number`, required)
- `completedDeadlineCount` (`number`, required)
- `failedDeadlineCount` (`number`, required)
- `error` (`string | null`, required)
- `items` (`Array<{ kind: "billing_cycle" | "dunning_retry"; status: "pending" | "processing" | "completed" | "failed"; dueAt: string; subscriptionId: string; customerName: string | null; invoiceNumber: string | null; invoiceId: string | null; outcome: string | null; detail: string | null; error: string | null }>`, required)
- `object` (`"test_clock_run"`, required)
- `livemode` (`boolean`, required)

### Transaction

- `paymentContext` (`{ reason: "first_subscription_payment" | "trial_conversion" | "recurring_billing" | "plan_change" | "reactivation" | "subscription_resume" | "one_time_payment" | "overage" | "adjustment" | "addon_activation" | "prepayment"; paymentLinkId: string | null; recovery: { type: "payment_recovery" } | { type: "dunning_retry"; attempt: number; maxAttempts: number } | null } | null`, required) — Charge context captured for new payments. Null for historical payments with no captured context.
- `id` (`string`, required)
- `invoiceId` (`string | null`, required)
- `grossAmount` (`number | null`, required) — Gross amount in USD cents. Null when the provider has not reported an honest USD figure; see presentmentAmount.
- `subtotal` (`number | null`, required) — Subtotal in USD cents (gross minus tax). Null when grossAmount is null.
- `taxAmount` (`number | null`, required)
- `presentmentAmount` (`number | null`, required) — Amount in the charge currency's smallest unit, as presented to the customer. Set for non-USD charges; null when the charge was made in USD.
- `amountRefunded` (`number`, required) — Cumulative confirmed refunds in the payment currency’s smallest unit.
- `currency` (`string`, required)
- `provider` (`PaymentProvider`, required) — The payment provider the charge was routed to: stripe, commet, or dlocal.
- `paymentMethod` (`PaymentMethod | null`, required) — The method used for this charge: card, apple_pay, google_pay, link, smartpix, oxxo, mercado_pago or nequi. Null when unknown.
- `subPaymentMethod` (`SubPaymentMethod | null`, required) — The source of funds for this charge, when reported by the provider. Null when unavailable or unknown.
- `status` (`TransactionStatus`, required)
- `customerEmail` (`string | null`, required)
- `customerName` (`string | null`, required)
- `paidAt` (`string | null`, required)
- `createdAt` (`string`, required)
- `updatedAt` (`string`, required)
- `availableAt` (`string | null`, required)
- `object` (`"transaction"`, required)
- `livemode` (`boolean`, required)

### TransactionListItem

- `paymentContext` (`{ reason: "first_subscription_payment" | "trial_conversion" | "recurring_billing" | "plan_change" | "reactivation" | "subscription_resume" | "one_time_payment" | "overage" | "adjustment" | "addon_activation" | "prepayment"; paymentLinkId: string | null; recovery: { type: "payment_recovery" } | { type: "dunning_retry"; attempt: number; maxAttempts: number } | null } | null`, required) — Charge context captured for new payments. Null for historical payments with no captured context.
- `id` (`string`, required)
- `invoiceId` (`string | null`, required)
- `grossAmount` (`number | null`, required) — Gross amount in USD cents. Null when the provider has not reported an honest USD figure; see presentmentAmount.
- `subtotal` (`number | null`, required) — Subtotal in USD cents (gross minus tax). Null when grossAmount is null.
- `taxAmount` (`number | null`, required)
- `presentmentAmount` (`number | null`, required) — Amount in the charge currency's smallest unit, as presented to the customer. Set for non-USD charges; null when the charge was made in USD.
- `amountRefunded` (`number`, required) — Cumulative confirmed refunds in the payment currency’s smallest unit.
- `currency` (`string`, required)
- `provider` (`PaymentProvider`, required) — The payment provider the charge was routed to: stripe, commet, or dlocal.
- `paymentMethod` (`PaymentMethod | null`, required) — The method used for this charge: card, apple_pay, google_pay, link, smartpix, oxxo, mercado_pago or nequi. Null when unknown.
- `subPaymentMethod` (`SubPaymentMethod | null`, required) — The source of funds for this charge, when reported by the provider. Null when unavailable or unknown.
- `status` (`TransactionStatus`, required)
- `customerEmail` (`string | null`, required)
- `customerName` (`string | null`, required)
- `paidAt` (`string | null`, required)
- `createdAt` (`string`, required)
- `updatedAt` (`string`, required)
- `object` (`"transaction"`, required)
- `livemode` (`boolean`, required)

### TransactionRetry

- `originalTransactionId` (`string`, required)
- `invoiceId` (`string`, required)
- `status` (`"processing" | "succeeded"`, required)
- `object` (`"transaction_retry"`, required)
- `livemode` (`boolean`, required)

### UsageAdjustment

- `id` (`string`, required)
- `value` (`number`, required)
- `previousValue` (`number`, required)
- `adjustment` (`number`, required)
- `customerId` (`string`, required)
- `reason` (`string | null`, required)
- `ts` (`string`, required)
- `createdAt` (`string`, required)
- `featureCode` (`string`, required)
- `object` (`"usage_adjustment"`, required)
- `livemode` (`boolean`, required)

### UsageCheck

Variants:

- `{ allowed: boolean; subscriptionStatus: string; featureCode: string; quantity: number; reason?: string; message?: string; consumptionModel: "metered"; current: number; remaining: number | null; unlimited: boolean; included: number; overageEnabled: boolean; overageUnitPrice: number | null; object: "usage_check"; livemode: boolean }`
- `{ allowed: boolean; subscriptionStatus: string; featureCode: string; quantity: number; reason?: string; message?: string; consumptionModel: "credits"; creditsPerUnit: number; estimatedCredits: number; unlimited: boolean; planCredits?: number; purchasedCredits: number; totalCredits?: number; planCreditLimit: { credits: number; interval: "day" | "week"; spent: number; remaining: number; resetsAt: string } | null; blockOnExhaustion: boolean; object: "usage_check"; livemode: boolean }`
- `{ allowed: boolean; subscriptionStatus: string; featureCode: string; quantity: number; reason?: string; message?: string; consumptionModel: "balance"; unitPrice: number; estimatedAmount: number; unlimited: boolean; currentBalance?: number; planBalance?: number; purchasedBalance: number; totalBalance?: number; planBalanceLimit: { amount: number; interval: "day" | "week"; spent: number; remaining: number; resetsAt: string } | null; blockOnExhaustion: boolean; currency: string; object: "usage_check"; livemode: boolean }`

### UsageCheckFallback

What the SDK returns in place of UsageCheck when Commet does not answer: a 5xx, a timeout or a network error after the SDK's retries. Access is granted so an outage never blocks your product.

- `allowed` (`true`, required) — Always true: the SDK grants access while Commet does not answer.
- `fallback` (`true`, required) — Always true: the SDK built this answer because Commet did not answer.
- `featureCode` (`string`, required) — The featureCode the call sent.
- `quantity` (`number`, required) — The quantity the call sent, or 1 when it sent none.

### UsageEvent

- `id` (`string`, required)
- `featureCode` (`string`, required)
- `value` (`number`, required)
- `customerId` (`string`, required)
- `eventId` (`string | null`, required)
- `ts` (`string`, required)
- `createdAt` (`string`, required)
- `properties` (`Array<{ property: string; value: string }>`, required)
- `consumption` (`{ model: "credits" | "balance"; deducted: number; unlimited: boolean; remaining?: number; blocked: boolean; planCreditLimit?: { credits: number; interval: "day" | "week"; spent: number; remaining: number; resetsAt: string } | null; planBalanceLimit?: { amount: number; interval: "day" | "week"; spent: number; remaining: number; resetsAt: string } | null }`, optional)
- `object` (`"usage_event"`, required)
- `livemode` (`boolean`, required)

### UsageQuota

- `featureCode` (`string`, required)
- `current` (`number`, required)
- `included` (`number`, required)
- `remaining` (`number | null`, required)
- `billedQuantity` (`number`, required)
- `unlimited` (`boolean`, required)
- `overageEnabled` (`boolean`, required)
- `asOf` (`string | null`, required)
- `object` (`"usage_quota"`, required)
- `livemode` (`boolean`, required)

### UsageQuotaEvent

- `id` (`string`, required)
- `customerId` (`string`, required)
- `featureCode` (`string`, required)
- `previousBalance` (`number`, required)
- `newBalance` (`number`, required)
- `ts` (`string`, required)
- `createdAt` (`string`, required)
- `object` (`"usage_quota_event"`, required)
- `livemode` (`boolean`, required)

### Webhook

- `id` (`string`, required)
- `url` (`string`, required)
- `events` (`Array<string>`, required)
- `description` (`string | null`, required)
- `isActive` (`boolean`, required)
- `apiVersion` (`string | null`, required)
- `createdAt` (`string`, required)
- `object` (`"webhook"`, required)
- `livemode` (`boolean`, required)

### WebhookAddonRef

- `id` (`string`, required)
- `name` (`string`, required)

### WebhookBalance

- `unlimited` (`boolean`, required) — true when the plan balance is unlimited: usage never spends it and only the plan balance limit caps it.
- `currentBalance` (`number`, optional) — The available balance, plan plus purchased, in rate scale. Equal to totalBalance. Omitted when unlimited is true.
- `planBalance` (`number`, optional) — The plan part in rate scale: spent first, replaced or rolled over at each reset, negative while overage is owed. Omitted when unlimited is true.
- `purchasedBalance` (`number`, required) — The purchased part in rate scale: top-ups and manual adjustments, spent after the plan part and kept until the subscription ends.
- `totalBalance` (`number`, optional) — planBalance plus purchasedBalance, in rate scale. Omitted when unlimited is true.

### WebhookBankRef

- `bankName` (`string | null`, required)
- `last4` (`string`, required)

### WebhookCardInfo

- `brand` (`string`, required)
- `last4` (`string`, required)
- `expMonth` (`number`, required)
- `expYear` (`number`, required)

### WebhookCreditsBalance

- `unlimited` (`boolean`, required) — true when the plan credits are unlimited: usage never spends them and only the plan credit limit caps it.
- `planCredits` (`number`, optional) — Plan credits left. Omitted when unlimited is true.
- `purchasedCredits` (`number`, required)
- `totalCredits` (`number`, optional) — planCredits plus purchasedCredits. Omitted when unlimited is true.

### WebhookPlanGrantTimelineEvent

- `id` (`string`, required) — The public ID of this plan grant event.
- `type` (`"created" | "updated" | "expired" | "revoked"`, required) — The durable lifecycle transition recorded by this event.
- `reason` (`string`, required) — The reason recorded for this transition.
- `source` (`"dashboard" | "api" | "system"`, required) — Where this transition originated.
- `previousExpiresAt` (`string | null`, required) — The prior expiration deadline for an update, otherwise null.
- `expiresAt` (`string | null`, required) — The expiration deadline after this transition, if any.
- `duration` (`"cycles" | "until_date" | "until_revoked" | null`, required) — The duration selected by a create or update event.
- `durationCycles` (`number | null`, required) — The selected cycle count when duration is cycles.
- `requestedExpiresAt` (`string | null`, required) — The requested deadline when duration is until_date.
- `createdAt` (`string`, required) — When this transition occurred.

### WebhookPlanRef

- `id` (`string`, required)
- `name` (`string`, required)

### WebhookSeatSummary

- `code` (`string`, required)
- `current` (`number | null`, required)
- `included` (`number | null`, required)
- `remaining` (`number | null`, required)
- `unlimited` (`boolean | null`, required)

### WebhookTest

- `success` (`boolean`, required)
- `deliveryId` (`string`, required)
- `deliveredAt` (`string`, required)
- `object` (`"webhook_delivery"`, required)
- `livemode` (`boolean`, required)
