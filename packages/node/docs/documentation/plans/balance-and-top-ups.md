---
title: Balance and Top-Ups
description: Configure prepaid monetary usage, adjust a subscription balance, and let customers buy more.
---

The Balance consumption model gives a subscription a monetary allowance. Billable usage draws down that balance using each feature's configured price.

## Configure a balance plan

In **Plans**, choose **Balance**, set the amount included at each reset, and add billable features. Use [AI Token Billing](/docs/ai-token-billing) when model token cost and margin determine the charge.

Plan balance resets monthly for monthly, quarterly, semiannual, yearly, free, and one-time plans. Weekly plans reset every seven days. A reset only touches the plan balance: purchased top-ups go to a separate purchased balance, which is spent after the plan balance and kept until the subscription ends, unless the plan [sets an expiry](#expire-purchased-balance).

By default, unused plan balance expires at each reset. Like a [credits plan](/docs/consumption-models#roll-over-unused-plan-credits), a balance plan can roll it over up to a cap with `unusedPlanBalance`, cap spending per day or week with `planBalanceLimit`, make the plan balance unlimited with `unlimitedPlanBalance`, or bill usage past the balance as overage with `blockOnExhaustion: false`. Automatic top-ups are set per subscription with `subscriptions.updateAutoTopUp`.

## Adjust balance without charging

Use an adjustment for a support correction, migration, or administrative grant:

**TypeScript**

```typescript
import { Commet } from "@commet/node";

const commet = new Commet({ apiKey: "ck_xxx" });

const balanceAdjustment = await commet.subscriptions.adjustBalance({
  id: "sub_xxx",
  amount: 5000,
});
```

**Python**

```python
from commet import Commet

commet = Commet("ck_xxx")

balance_adjustment = commet.subscriptions.adjust_balance(
    "sub_xxx",
    amount=5000,
)
```

**Go**

```go
client, err := commet.New("ck_xxx")
if err != nil {
	log.Fatal(err)
}
ctx := context.Background()

balanceAdjustment, err := client.Subscriptions.AdjustBalance(ctx, "sub_xxx", &commet.AdjustBalanceParams{
	Amount: 5000,
})
if err != nil {
	log.Fatal(err)
}
```

**Java**

```java
import co.commet.Commet;
import co.commet.params.AdjustBalanceParams;

var commet = Commet.builder().apiKey("ck_xxx").build();

var balanceAdjustment = commet.subscriptions().adjustBalance(
    "sub_xxx",
    AdjustBalanceParams.builder(5000L).build()
);
```

**PHP**

```php
use Commet\Commet;

$commet = new Commet('ck_xxx');

$balanceAdjustment = $commet->subscriptions->adjustBalance(
    id: 'sub_xxx',
    amount: 5000,
);
```

A positive amount adds balance; a negative amount removes it. Adjustments do not charge the customer's payment method, so keep the reason specific.

## Charge for a top-up

**TypeScript**

```typescript
import { Commet } from "@commet/node";

const commet = new Commet({ apiKey: "ck_xxx" });

const balanceTopup = await commet.subscriptions.topupBalance({
  id: "sub_xxx",
  amount: 5000,
});
```

**Python**

```python
from commet import Commet

commet = Commet("ck_xxx")

balance_topup = commet.subscriptions.topup_balance(
    "sub_xxx",
    amount=5000,
)
```

**Go**

```go
client, err := commet.New("ck_xxx")
if err != nil {
	log.Fatal(err)
}
ctx := context.Background()

balanceTopup, err := client.Subscriptions.TopupBalance(ctx, "sub_xxx", &commet.TopupBalanceParams{
	Amount: 5000,
})
if err != nil {
	log.Fatal(err)
}
```

**Java**

```java
import co.commet.Commet;
import co.commet.params.TopupBalanceParams;

var commet = Commet.builder().apiKey("ck_xxx").build();

var balanceTopup = commet.subscriptions().topupBalance(
    "sub_xxx",
    TopupBalanceParams.builder(5000L).build()
);
```

**PHP**

```php
use Commet\Commet;

$commet = new Commet('ck_xxx');

$balanceTopup = $commet->subscriptions->topupBalance(
    id: 'sub_xxx',
    amount: 5000,
);
```

A top-up creates its invoice and charges the payment method attached to the subscription. The balance is added once the payment is confirmed: the response's `status` is `succeeded`, or `processing` when the payment method confirms later, such as Pix. A declined payment adds nothing and voids the invoice. Customers can also buy balance from the [Customer Portal](/docs/customer-portal).

Without a saved payment method, the request returns `402`. Send `successUrl` to receive a `status` of `requires_checkout` and a `checkoutUrl` instead: the customer pays the top-up there and saves the payment method in one step, and the balance is added when the payment is confirmed. Don't send the top-up again after the customer returns.

### Volume prices

Volume prices charge less for larger top-ups, while the balance still receives the whole amount. In the plan's **Balance rules**, open **Top-ups**, choose **Add volume price**, and set **From amount** and its **Price per $1**. A top-up that reaches a volume price is charged its amount at that price; with several, at the highest one it reaches. Below the first one, a top-up charges what it adds.

With volume prices from $100 at $0.95 per $1 and from $500 at $0.90:

| Top-up | Charged before tax | Balance added |
| ------ | ------------------ | ------------- |
| $50    | $50.00             | $50.00        |
| $100   | $95.00             | $100.00       |
| $500   | $450.00            | $500.00       |

The same price applies to every way of topping up: the API, the Customer Portal, the checkout from `successUrl`, and automatic top-ups. The invoice charges the discounted amount; the purchased balance and [`balance.topped_up`](/docs/webhooks/balance-topped-up) carry the whole amount added. Each volume price starts above the minimum top-up and above the one before it, costs less than $1 per $1 and less than the one before it, and a plan holds up to 10. Other currencies convert the starting amount with the plan's exchange rate, like the minimum top-up.

Volume prices are terms of the plan version, so they change through a [draft](/docs/plan-versions#edit-through-the-api). Through the API, send them as `rules.topUpTiers`: `fromAmount` in USD cents and `unitPrice` as what each $1 costs on a scale where 10000 = $1.00. The list replaces the current one, `[]` removes it, and turning top-ups off removes it too:

```typescript
await commet.plans.updateDraft({
  id: 'pln_xxx',
  draftId: 'plr_draft',
  rules: {
    topUpTiers: [
      { fromAmount: 10000, unitPrice: 9500 },
      { fromAmount: 50000, unitPrice: 9000 },
    ],
  },
})
```

## Expire purchased balance

By default, purchased balance never expires. To make it expire, open the plan's **Balance rules**, edit **Purchased balance**, turn on **Expire purchased balance** and set **Months after each top-up**, a whole number from 1 to 120. It goes into a draft until you [publish it](/docs/plan-versions#edit-in-the-dashboard). Through the API, send `rules.purchaseExpiry` in a draft, as `{ count: 12, interval: 'month' }`; `null` removes it.

- Each top-up, automatic top-up and positive adjustment expires on its own date: the day its balance was added, plus the term, or the last day of the month when that month is shorter.
- The term comes from the plan version the subscription followed when the top-up was made. Changing the term, or moving the subscription to another version or plan, keeps the dates already set.
- The part of a top-up that pays overage the subscription owes does not expire. A customer who owes $5 and tops up $20 has $15 that expires.
- Usage spends the plan balance first, then dated purchased balance from the soonest to expire, then purchased balance without a date. A negative adjustment takes only purchased balance, in the same order.
- On its date, whatever is left of the top-up expires and [`balance.purchase_expired`](/docs/webhooks/balance-purchase-expired) fires with `expiredAmount` and `currency`. When the expiry leaves the subscription low or out of balance, `balance.low` or `balance.depleted` and `customer.state_changed` fire, and an automatic top-up buys at once, as after usage.
- [`balance.topped_up`](/docs/webhooks/balance-topped-up) and `balance.granted` carry the balance's `expiresAt`, and the subscription's `balance.nextExpiration` returns the amount that expires next with its date. The [Customer Portal](/docs/customer-portal) shows the term and the next expiry under the purchased balance.

## Enforce before spending

Check usage before work that should not run with insufficient balance, then track only completed work. Use a stable idempotency key so a retry does not deduct twice.

Use **Credits** instead when customers should buy product-specific units rather than a monetary amount.
