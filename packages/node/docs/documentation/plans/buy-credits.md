---
title: Buy Credits
description: Let customers buy any quantity of credits at the plan's price per credit, from the Customer Portal or the API, and top up credits automatically.
---

Customers buy more credits when they run out of included plan credits, at the price per credit of their plan version. Only available for plans using the **Credits** [consumption model](/docs/consumption-models). Bought credits are spent after the plan credits and never expire, unless the plan [sets an expiry](#expire-purchased-credits).

## Set the price per credit

Set a price per credit on the plan to let customers buy any whole quantity of credits. Open **Plans**, select a credits plan, and edit **Buying credits** under **Credit rules**: the **Price per credit** and an optional minimum. The change goes into a draft until you [publish it](/docs/plan-versions#edit-in-the-dashboard). A plan without a price per credit sells no credits.

### Volume prices

Volume prices give larger purchases a lower price per credit. In **Buying credits**, choose **Add volume price** and set **From credits** and its **Price per credit**. A purchase that reaches a volume price pays it on every credit; with several, it pays the highest one it reaches. Below the first one the plan's price per credit applies, and overage always uses the price per credit.

With a price per credit of $0.10 and volume prices from 1,000 credits at $0.09 and from 5,000 at $0.08:

| Quantity | Price per credit | Total   |
| -------- | ---------------- | ------- |
| 500      | $0.10            | $50.00  |
| 1,000    | $0.09            | $90.00  |
| 4,999    | $0.09            | $449.91 |
| 5,000    | $0.08            | $400.00 |

The same price applies to every way of buying: the API, the Customer Portal, the checkout from `successUrl`, and automatic top-ups. Each volume price starts above the minimum and above the one before it, costs less per credit than the price per credit and the one before it, and a plan holds up to 10. Other currencies convert it with the plan's exchange rate, like the price per credit.

Volume prices are terms of the plan version, so they change through a draft. Through the API, send them as `rules.creditPurchaseTiers` with `unitPrice` on a scale where 10000 = $1.00. The list replaces the current one, `[]` removes it, and turning purchases off removes it too:

```typescript
await commet.plans.updateDraft({
  id: 'pln_xxx',
  draftId: 'plr_draft',
  rules: {
    creditPurchaseUnitPrice: 1000,
    creditPurchaseTiers: [
      { fromQuantity: 1000, unitPrice: 900 },
      { fromQuantity: 5000, unitPrice: 800 },
    ],
  },
})
```

## Buy credits from the Customer Portal

In the [Customer Portal](/docs/customer-portal), the customer clicks **Buy credits** and chooses the quantity. With a saved payment method, Commet charges it at once. Without one, **Continue to payment** opens a checkout where the customer pays the purchase and saves the payment method in one step. If the price per credit or the minimum changes while the dialog is open, the customer sees the new total and confirms again; nothing is charged at the old price.

## Buy credits through the API

```typescript
await commet.subscriptions.purchaseCredits({
  id: 'sub_xxx',
  quantity: 500,
})
```

Commet creates the purchase invoice, charges the saved payment method at the price per credit of the subscription's plan version and adds the purchased credits once the payment is confirmed. The response's `status` is `succeeded` when the credits were added, or `processing` when the payment method confirms later, such as Pix: the credits are added and [`credits.purchased`](/docs/webhooks/credits-purchased) fires when the payment is confirmed. A declined payment adds nothing and voids the invoice.

| Response                | Cause                                                                                               |
| ----------------------- | --------------------------------------------------------------------------------------------------- |
| `400 validation_error`  | The quantity is below the plan's minimum, or the plan doesn't sell credits                          |
| `402 no_payment_method` | The subscription has no saved payment method Commet can charge, and the request has no `successUrl` |
| `402 payment_failed`    | The charge was declined                                                                             |

### Customers without a saved payment method

Send `successUrl` to let a customer without a saved payment method buy credits. The response's `status` is `requires_checkout`, with a `checkoutUrl` where the customer pays the purchase and saves the payment method in one step:

```typescript
const purchase = await commet.subscriptions.purchaseCredits({
  id: 'sub_xxx',
  quantity: 500,
  successUrl: 'https://your-app.com/credits',
})

if (purchase.status === 'requires_checkout') {
  redirect(purchase.checkoutUrl)
}
```

Nothing is charged until the customer pays. The credits are added and [`credits.purchased`](/docs/webhooks/credits-purchased) fires when the payment is confirmed, so don't send the purchase again after the customer returns. An unpaid checkout expires after 24 hours and leaves nothing owed. A subscription with a saved payment method is charged directly, and a declined charge returns `402` with or without `successUrl`.

The effective minimum is the larger of the configured minimum and the smallest quantity that reaches the minimum charge of the payment provider that charges the customer in that currency.

## Top up credits automatically

Auto top-up buys credits with the saved payment method when the subscription's credits fall to a threshold.

```typescript
await commet.subscriptions.updateAutoTopUp({
  id: 'sub_xxx',
  enabled: true,
  threshold: 100,
  quantity: 500,
  maxPerPeriod: 3,
})
```

| Parameter      | Type      | Description                                                     |
| -------------- | --------- | --------------------------------------------------------------- |
| `enabled`      | `boolean` | Turns automatic purchases on or off                             |
| `threshold`    | `integer` | Plan and purchased credits at or below which a top-up is bought |
| `quantity`     | `integer` | Credits each top-up buys. At least the plan's minimum           |
| `maxPerPeriod` | `integer` | Successful top-ups per credit renewal period. `1` to `100`      |

Send only the fields that change. Enabling requires a plan with a price per credit. Read the current settings, `status`, `topUpsThisPeriod`, and `lastFailure` with `getAutoTopUp`.

While a credit purchase is still processing, auto top-up does not buy again. A top-up confirmed later counts in the period it was triggered; one declined later counts as a failed top-up.

Auto top-up pauses after 3 consecutive failed top-ups, or after one whose charge couldn't be refunded. It resumes when the payment method changes, a credit purchase is paid, or you save it enabled again.

Customers turn it on and edit it in the [Customer Portal](/docs/customer-portal) under **Auto top-up**. In the dashboard, it appears on the subscription detail.

## Expire purchased credits

By default, purchased credits never expire. To make them expire, open the plan's **Credit rules**, edit **Purchased credits**, turn on **Expire purchased credits** and set **Months after each purchase**, a whole number from 1 to 120. Like other plan terms, it goes into a draft until you [publish it](/docs/plan-versions#edit-in-the-dashboard). Through the API, send `rules.purchaseExpiry` in a draft; `null` removes it:

```typescript
await commet.plans.updateDraft({
  id: 'pln_xxx',
  draftId: 'plr_draft',
  rules: {
    purchaseExpiry: { count: 24, interval: 'month' },
  },
})
```

- Each purchase, automatic top-up and positive manual adjustment expires on its own date: the day its credits were added, plus the term. On a 1-month term, credits added on January 31 expire on the last day of February.
- The term comes from the plan version the subscription followed when the purchase was made. Changing the term, or moving the subscription to another version or plan, keeps the dates already set; later purchases take the term of the version the subscription follows.
- Usage spends plan credits first, then dated purchased credits from the soonest to expire, then purchased credits without a date. A negative manual adjustment takes only purchased credits, in the same order.
- On its date, whatever is left of the purchase expires and [`credits.purchase_expired`](/docs/webhooks/credits-purchase-expired) fires with `expiredCredits`. When the expiry leaves the subscription low or out of credits, `credits.low` or `credits.depleted` and `customer.state_changed` fire, and [auto top-up](#top-up-credits-automatically) buys at once, as after usage.
- [`credits.purchased`](/docs/webhooks/credits-purchased) and `credits.granted` carry the credits' `expiresAt`, and the subscription's `credits.nextExpiration` returns the credits that expire next with their date. The [Customer Portal](/docs/customer-portal) shows the term and the next expiry under the purchased credits.
- In sandbox, advancing the [Test Clock](/docs/testing-sandbox#test-clock) past a date expires the purchase as in live.

## Credit packs

Credit packs were removed: customers buy credits by quantity. Credits already bought with a pack stay available and are spent as before. In every API version, `GET /credit-packs` returns an empty list, creating, updating or deleting a pack returns `410 endpoint_deprecated`, and a purchase with `creditPackId` returns `404 credit_pack_not_found` and charges nothing. Send `quantity` instead.
