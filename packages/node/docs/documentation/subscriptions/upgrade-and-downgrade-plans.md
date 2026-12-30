---
title: Upgrade and Downgrade Plans
description: Upgrades apply at once with proration and downgrades wait for renewal. Through the API, choose when a change applies and move to any paid plan.
---

Customers change plans through the [Customer Portal](/docs/customer-portal), and you change them from the dashboard or the API. Commet handles proration, feature transitions, and billing adjustments automatically.

## Plan change behavior

| Change                     | Behavior                                  | Example                   |
| -------------------------- | ----------------------------------------- | ------------------------- |
| **Upgrade**                | Applied immediately with prorated billing | Starter ($29) → Pro ($99) |
| **Downgrade**              | Takes effect at next renewal              | Pro ($99) → Starter ($29) |
| **Interval change (up)**   | Applied immediately                       | Monthly → Yearly          |
| **Interval change (down)** | Takes effect at next renewal              | Yearly → Monthly          |

Both plans must be in the same [Plan Group](/docs/plan-groups): the dashboard, the Customer Portal and the API reject a change to a plan in another group, or between plans without a group. To move a customer to any paid plan through the API, or to choose when the change applies, send [`effective`](#choose-when-a-change-applies). Free-to-paid changes open a checkout for the customer to pay. When the new price has a [trial without a payment method](/docs/trial-periods#start-a-trial-without-a-payment-method) and the customer never had that plan, the trial starts at once instead. To give trial days on the change, send [`customTrialDays`](#give-trial-days-on-a-change-from-a-free-plan).

A change to another plan lands on that plan's current [version](/docs/plan-versions). The destination must sell the customer's currency in their country: otherwise the change and its preview return `422 missing_regional_price`, and the portal doesn't offer that plan. To move a customer to a newer version of the same plan, [change its version](/docs/manage-subscriptions#change-the-plan-version) instead.

Immediate changes accept an `offerId` or a [`promoCode`](/docs/promo-codes#apply-a-code-on-a-plan-change). Scheduled changes accept neither.

An immediate upgrade is rejected with a seat-limit error when the customer's current seats exceed the target plan's included seats for a seat feature that is not unlimited and has overage disabled. Reduce seats first, or pick a plan with enough included seats. Interval-only changes are not affected, and neither are scheduled downgrades that don't send `effective`.

If the charge for an immediate change is declined, or there is no payment method to charge, the plan doesn't change. The API returns `402 payment_failed` with `details.checkoutUrl`, a checkout where your customer pays the change with another method, and the Customer Portal opens that checkout. The error `message` carries the provider's reason, and when the payment method was declined, `details.declineCode` carries its decline code. During a trial without a payment method, an immediate change returns `409 no_payment_method` with `details.checkoutUrl`. Scheduled changes still apply.

If you need to expand features or limits temporarily without changing the subscription's plan, price, or billing cycle, use a [Plan Grant](/docs/plan-grants) instead.

## Choose when a change applies

Send `effective` to choose when a change of plan or billing interval between paid plans applies. With it, the new plan can be any paid plan of your organization: in the same Plan Group, in another one or in none. The dashboard has no control for it.

| `effective`  | What happens                                                                                                                                                                                                         |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `now`        | Charges the saved payment method at once: the new plan's full price and extra seats, plus the current plan's extra usage so far, minus the credit for the unused days. A new billing period starts.                  |
| `period_end` | Charges nothing now. At the renewal the subscription moves to the new plan and pays its full price, plus the extra usage of the period that ends, billed with the included amounts and prices of the plan it leaves. |

Preview the charge first, then apply the change:

```typescript
const preview = await commet.subscriptions.previewChange({
  id: 'sub_xxx',
  planCode: 'scale',
  effective: 'now',
})

const change = await commet.subscriptions.changePlan({
  id: 'sub_xxx',
  planCode: 'scale',
  effective: 'now',
})
```

With `now`, the preview adds the extra usage and the extra seats to the total. Halfway through the month, a move to a $139 plan returns, in cents:

| Field                | Amount  | What it is                                                |
| -------------------- | ------- | --------------------------------------------------------- |
| `newPlanCharge`      | `13900` | Full price of the new plan                                |
| `currentPlanOverage` | `2500`  | Extra usage of the current plan                           |
| `newPlanExtraSeats`  | `0`     | Seats above the new plan's included amount                |
| `currentPlanCredit`  | `6950`  | Unused days of the current plan                           |
| `estimatedTotal`     | `9450`  | What the change charges, before taxes and customer credit |

- When the unused days are worth more than the change, nothing is charged and the difference stays as customer credit.
- With either value, a new plan that doesn't fit the customer's seats is rejected at once with `409 seat_limit_exceeded`.
- `now` sends [`subscription.plan_changed`](/docs/webhooks/subscription-plan-changed). `period_end` sends [`subscription.plan_change_scheduled`](/docs/webhooks/subscription-plan-change-scheduled), and `subscription.plan_changed` when the change applies.
- A preview with `period_end` returns `400 plan_change_scheduled`, because nothing is charged now.
- During a trial, `period_end` applies the change when the trial ends.

These requests return `400 validation_error` and change nothing:

- `period_end` on a change from a free plan or from a one-time purchase.
- `now` on a change from a paid plan to a free plan.

## Give trial days on a change from a free plan

Send `customTrialDays` to move a customer from a free plan to a paid plan with a trial. The dashboard has no control for it.

```typescript
const change = await commet.subscriptions.changePlan({
  id: 'sub_xxx',
  planCode: 'pro',
  customTrialDays: 14,
})
```

Unless the new price has a [trial without a payment method](/docs/trial-periods#start-a-trial-without-a-payment-method), `change.outcome` is `requires_checkout`: send your customer to `change.checkoutUrl`. The checkout saves the card without charging it, the trial starts when the card is saved, and the first charge comes when the trial ends.

- Until the card is saved, or if saving it fails, the customer stays on the free plan with the same access.
- When the new price's trial needs no payment method, the trial starts at once, with no checkout and no card.
- `customTrialDays` replaces the price's trial days and applies even when the customer had the plan before. `0` starts no trial: the customer pays the change through the checkout.
- With an `offerId` or `promoCode`, the discount starts at the first charge after the trial.
- Starting the trial sends [`subscription.plan_changed`](/docs/webhooks/subscription-plan-changed) and [`trial.started`](/docs/webhooks/trial-started). Creating the checkout sends no webhook.
- If the free subscription is canceled before the card is saved, the checkout stops working and no trial starts.

`previewChange` accepts `customTrialDays` too and returns `estimatedTotal: 0` when a trial starts.

These requests return `400 validation_error` and change nothing:

- `customTrialDays` on a change from a paid plan, or to a free plan.
- `customTrialDays` with an `offerId` or `promoCode` when the new price's trial needs no payment method.
- A value that isn't a whole number from `0` to `730`.

## Revoke a scheduled plan change

A scheduled plan or interval change can be revoked before it takes effect, so the subscription stays on its current plan:

- Customers choose **Keep current plan** in the portal. It's hidden when the change goes to a plan outside their Plan Group.
- In the dashboard, open the subscription and choose **Revert plan change**.
- Through the API, call `DELETE /subscriptions/{id}/scheduled-plan-change`.

```typescript
await commet.subscriptions.revokeScheduledPlanChange({ id: 'sub_xxx' })
```

A subscription with nothing scheduled returns `409 no_scheduled_plan_change`. One whose payment authorization must be renewed first returns `409 no_payment_method`.

## Dashboard

From a customer's subscription detail page, click **Change plan** and select the new plan. The same upgrade/downgrade rules apply.
