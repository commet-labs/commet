---
title: Trial Periods
description: Set free trial days on a plan price, with or without a payment method, and override them per subscription with customTrialDays or skipTrial.
---

A trial is a number of free days set on a plan price. [Offers](/docs/offers) hold discounts only; a discount starts after the trial.

## Set trial days on a price

In the dashboard, open **Plans**, select the plan, and open the price. Enter the **Free trial** days, choose whether to **Require a payment method**, and choose **Save to draft**. The trial applies to new subscriptions once you [publish the draft](/docs/plan-versions#edit-in-the-dashboard).

```typescript
await commet.plans.updatePrice({
  id: 'pln_xxx',
  priceId: 'pp_xxx',
  trialDays: 14,
})
```

| Parameter                    | Type      | Description                                                                     |
| ---------------------------- | --------- | ------------------------------------------------------------------------------- |
| `trialDays`                  | `integer` | Free days before the first charge. `0` to `730`; `0` removes the trial          |
| `trialRequiresPaymentMethod` | `boolean` | Default `true`. `false` starts the trial without checkout. Requires `trialDays` |

One-time prices can't have a trial.

A subscription keeps the trial days it accepted. Changing `trialDays` publishes a new plan version and affects only new subscriptions.

## Start a trial with a payment method

```typescript
const { checkoutUrl } = await commet.subscriptions.create({
  customerId: 'user_123',
  planCode: 'pro',
})
```

Redirect the customer to `checkoutUrl`. Checkout saves the payment method without charging it, and the subscription becomes `trialing` with `trialEndsAt` set.

When the trial ends, Commet charges the selected price of the subscription's plan version and the subscription becomes `active`. A promo code typed in the trial checkout discounts the first invoice after the trial.

## Start a trial without a payment method

> **Warning**
>
> A price with `trialRequiresPaymentMethod: false` rejects `offerId`, `promoCode`, `cardPromotionId`, `provider` and `paymentMethodTypes` at creation with `400`. An organization that can't charge yet receives `403`.

```typescript
const subscription = await commet.subscriptions.create({
  customerId: 'user_123',
  planCode: 'pro',
})
// subscription.status === 'trialing'
// subscription.checkoutUrl === null
// subscription.hasPaymentMethod === false
```

The trial starts immediately, with no checkout and no charge. The customer adds a card from the [Customer Portal](/docs/customer-portal) (**Add card**) or through a link from `subscriptions.updatePaymentMethod`.

When the trial ends without a card:

- The subscription moves to the [plan group's default plan](/docs/plan-groups#default-plan-and-signup-trial) and `subscription.plan_changed` fires.
- Without a default plan, the subscription is canceled with `cancelReason: "trial_ended_without_payment_method"`.
- No invoice is created. `trial.expired` fires in both cases.

With a card added, the trial ends like a trial that started with one.

During the trial, an immediate plan change returns `409 no_payment_method` with `details.checkoutUrl`, a checkout where your customer pays the change. Scheduled changes still apply.

## Override the trial per subscription

| Field             | Effect                                                |
| ----------------- | ----------------------------------------------------- |
| `customTrialDays` | Replaces the price's trial days for this subscription |
| `skipTrial: true` | Starts without a trial                                |

Both combine with `offerId`. The Offer's discount starts after the trial.

```typescript
await commet.subscriptions.create({
  customerId: 'user_123',
  planCode: 'pro',
  offerId: 'ofr_xxx',
  customTrialDays: 21,
})
```

On a change from a free plan to a paid plan, send `customTrialDays` to `changePlan`: see [Give trial days on a change from a free plan](/docs/upgrade-and-downgrade-plans#give-trial-days-on-a-change-from-a-free-plan).

## Extend a trial

Move the end of a running trial to a later date. Nothing is charged until the new date: the first charge, or the move to the plan group's default plan when no payment method is saved, happens at the new `trialEndsAt`.

In the dashboard, open the subscription and choose **Extend trial**. Pick the **New trial end** on the calendar or with a shortcut under **Extend by**, then choose **Extend trial**.

```typescript
const subscription = await commet.subscriptions.extendTrial({
  id: 'sub_xxx',
  trialEndsAt: '2027-02-01T00:00:00.000Z',
})
```

- `trialEndsAt` must be after the current trial end and after now, and at most 730 days from now. Otherwise the request returns `400 validation_error`.
- Sending the current trial end changes nothing.
- Credits, balance and included usage keep refilling every month of the trial (every week on weekly plans) until the day it ends.
- An Offer applied to the subscription still starts when the trial ends.
- Commet sends [`trial.extended`](/docs/webhooks/trial-extended). If the new end falls on a different UTC day, `trial.will_end` can fire again 3 days before it.

Only a `trialing` subscription can extend its trial. A scheduled cancellation or pause returns `409 already_scheduled`, a pending plan change `409 plan_change_scheduled`, and a plan change payment still processing `409 charge_in_progress`.

## Eligibility

A customer gets one trial per plan. A customer who already had the plan, in a trial or paying, gets no trial and goes through the regular checkout, including with `customTrialDays` at creation.

With `customTrialDays` on a [change from a free plan](/docs/upgrade-and-downgrade-plans#give-trial-days-on-a-change-from-a-free-plan), a customer who had the plan gets the trial too.

`prepaidPeriods` above `1` and `cancelAtPeriodEnd: true` skip the price's trial; with `customTrialDays` above `0` they return `400`. `cardPromotionId` skips a trial that requires a payment method.

## Trial webhooks

- [`trial.checkout_ready`](/docs/webhooks/trial-checkout-ready): the trial checkout link is ready.
- [`trial.started`](/docs/webhooks/trial-started): the trial began. Grant access.
- [`trial.will_end`](/docs/webhooks/trial-will-end): the trial ends within 3 days.
- [`trial.extended`](/docs/webhooks/trial-extended): you moved the trial end to a later date.
- [`trial.converted`](/docs/webhooks/trial-converted): the customer changed plan before the trial ended.
- [`trial.expired`](/docs/webhooks/trial-expired): the trial ran out.

## Limitations

- `trialDays` accepts `0` to `730`. The dashboard accepts whole days from `1` to `730`; leave it empty for no trial.
- One trial per customer per plan, except with `customTrialDays` on a change from a free plan.
- An extended trial ends at most 730 days from the day you extend it.
- Trials don't combine with `prepaidPeriods` above `1` or `cancelAtPeriodEnd: true`.
- A trial without a payment method can't start with an Offer, promo code, card promotion, provider override or `paymentMethodTypes`.
