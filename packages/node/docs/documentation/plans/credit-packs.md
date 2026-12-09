---
title: Credit Packs
description: Sell credit packs, let customers buy a chosen quantity of credits at the plan price, and top up credits automatically at a threshold.
---

Credit Packs are additional credit packages customers can purchase when they run out of included plan credits. Only available for plans using the **Credits** [consumption model](/docs/consumption-models).

## Credit pack components

| Component     | Description                   | Example                      |
| ------------- | ----------------------------- | ---------------------------- |
| **Pack Name** | Customer-facing name          | "Starter Pack", "Power Pack" |
| **Credits**   | Number of credits in the pack | 100, 500, 2000               |
| **Price**     | How much the pack costs       | $10.00, $40.00               |

## Availability by subscription status

Credit packs can be purchased on any subscription with a payment method — including during a trial and on free plans. Free plan customers are prompted to enter a payment method on their first purchase.

## Create credit packs in the dashboard

Go to **Credit Packs** and click **Create Credit Pack**. Pack names must be unique within your organization. A new pack is sold on the current version of every credits plan, or of the plans you choose in `planIds`.

## Credit packs and plan versions

Each [plan version](/docs/plan-versions) lists the credit packs it sells, with their prices. Creating or editing a pack publishes a new version of each plan that sells it:

- New customers can buy the pack at its price on the plan's current version.
- Existing subscribers keep the packs and prices of their version. Buying a pack their version doesn't sell returns `409 credit_pack_unavailable` until you [move them](/docs/plan-versions#move-subscribers) to a version that sells it.

Send `planIds` when you create or update a pack to choose the plans that sell it. Left out on create, or empty, every plan sells it, including plans created later. Each entry is a plan ID or a plan code.

## List credit packs via SDK

### TypeScript

```typescript
const { data } = await commet.creditPacks.list()
```

### Python

```python
response = commet.credit_packs.list()
```

### Go

```go
result, err := client.CreditPacks.List(ctx)
```

### Java

```java
var creditPacks = commet.creditPacks().list();
```

### PHP

```php
$result = $commet->creditPacks->list();
```

### cURL

```bash
curl https://commet.co/api/v1/credit-packs \
  -H "x-api-key: $COMMET_API_KEY"
```

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": "cpk_abc123",
      "name": "Starter Pack",
      "description": "100 credits for light usage",
      "credits": 100,
      "price": 1000,
      "currency": "usd"
    }
  ]
}
```

The `price` field is the USD price in **cents** (1000 = $10.00). For other currencies, Commet converts it with the plan's exchange rate, unless the plan version sets the pack's price by hand for the buyer's country in the [Regional prices](/docs/regional-prices#set-prices-by-country) tab.

## Buy a chosen quantity of credits

Set a price per credit on the plan to let customers buy any whole quantity instead of a fixed pack. Open **Plans**, select a credits plan, and edit **Buying credits** under **Credit rules**: the **Price per credit** and an optional minimum. The change goes into a draft until you [publish it](/docs/plan-versions#edit-in-the-dashboard).

```typescript
await commet.subscriptions.purchaseCredits({
  id: 'sub_xxx',
  quantity: 500,
})
```

Commet creates the purchase invoice, charges the saved payment method at the price per credit of the subscription's plan version and adds the purchased credits once the payment is confirmed. Send `creditPackId` instead of `quantity` to buy a pack. The response's `status` is `succeeded` when the credits were added, or `processing` when the payment method confirms later, such as Pix: the credits are added and [`credits.purchased`](/docs/webhooks/credits-purchased) fires when the payment is confirmed. A declined payment adds nothing and voids the invoice.

| Response                      | Cause                                                                                               |
| ----------------------------- | --------------------------------------------------------------------------------------------------- |
| `400 validation_error`        | The quantity is below the plan's minimum, or the plan doesn't sell credits                          |
| `402 no_payment_method`       | The subscription has no saved payment method Commet can charge, and the request has no `successUrl` |
| `402 payment_failed`          | The charge was declined                                                                             |
| `409 credit_pack_unavailable` | The subscription's plan version doesn't sell the pack                                               |

### Customers without a saved payment method

Send `successUrl` to let a customer without a saved payment method buy a quantity or a pack. The response's `status` is `requires_checkout`, with a `checkoutUrl` where the customer pays the purchase and saves the payment method in one step:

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

The effective minimum is the larger of the configured minimum and the smallest quantity that reaches the currency's minimum charge.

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
