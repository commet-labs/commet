---
title: Handle Failed Payments
description: What happens when a customer's payment fails and how they can reactivate from the Customer Portal.
---

When a renewal payment fails, the subscription moves to `past_due` and enters dunning. The customer keeps service during this grace window while Commet retries the charge. Customers can reactivate sooner by paying at the checkout the Customer Portal opens, with their saved method or another one.

## What happens when a payment fails

1. The subscription status changes to `past_due`
2. The failed invoice is marked as `outstanding`
3. The customer keeps service: usage events and seat events still work (usage accrues as debt)
4. The customer receives an email notification
5. Commet retries the charge on the calendar of your retry window (dunning)

If a retry succeeds, the subscription returns to `active`. If all retries fail, the invoice is marked as `uncollectible` and the subscription is canceled. When the plan's group has a [default plan](/docs/plan-groups#default-plan-and-signup-trial), the subscription moves to it instead and `subscription.plan_changed` fires.

## Provider error mapping

Commet translates provider responses into a common payment outcome and keeps the provider detail alongside it. For recurring failures, the [`payment.failed`](/docs/webhooks/payment-failed) webhook exposes `failureCode`, `failureMessage`, and a `recoveryUrl` when a recovery path is available. The exact `failureCode` depends on the provider, so use the normalized outcome and the recovery URL for customer handling instead of matching only one provider's raw codes.

| Payment outcome                      | What it means                                                     | What to do                                                                                                                                                                 |
| ------------------------------------ | ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `requires_action`                    | The provider needs an additional customer step, such as 3D Secure | Keep the customer in checkout and complete the authentication flow                                                                                                         |
| `PAYMENT_FAILED` with a decline code | The provider rejected the charge                                  | Show a retry or alternate payment method and record the provider code for support                                                                                          |
| `payment.failed`                     | A recurring charge failed and the invoice entered dunning         | Keep service during the grace window, communicate the recovery path, and wait for a retry or recovery                                                                      |
| `payment.retry_failed`               | All scheduled dunning retries were exhausted                      | Revoke paid access according to your product policy. If the subscription was canceled, the customer can still pay the `recoveryUrl` from `payment.failed` to reactivate it |

Initial checkout card declines do not emit `payment.failed`; the checkout response carries the failure state directly. Recurring failures use the dunning flow below.

## Automatic retries

You choose how long Commet retries in **Settings → Revenue recovery**: 7, 14, 21 or 30 days. Each window has a fixed calendar counted from the original failure, and 7 days is the default:

| Window           | Retries | Days after the failure        |
| ---------------- | ------- | ----------------------------- |
| 7 days (default) | 4       | 1, 3, 5 and 7                 |
| 14 days          | 6       | 1, 3, 5, 7, 10 and 13         |
| 21 days          | 8       | 1, 3, 5, 9, 11, 13, 15 and 20 |
| 30 days          | 8       | 1, 3, 5, 9, 14, 19, 24 and 29 |

A subscription never retries for longer than its billing period: weekly subscriptions always use the 7-day calendar, and monthly subscriptions use the 21-day calendar when the window is 30 days. A subscription keeps the window it had when its payment failed, even if you change the setting later. The calendar is anchored to the failure and never moves. After the last failed retry the subscription is canceled, or moves to the plan group's default plan.

Manual retries from the Customer Portal or [`reactivate`](#retry-the-charge-server-to-server) use the default payment method and have separate daily limits. They do not consume automatic retry slots or start another charge while an automatic retry is in progress.

### Saved payment methods

Commet first tries the default saved method on the subscription's payment connection. After a confirmed decline, it tries the other available methods on that connection, newest first. OXXO is excluded from these retries. Changing country routing does not change the connection used for these retries.

Trying several methods counts as one scheduled retry. Commet stops when a payment succeeds. If a result is pending or unknown, it waits for that result before trying another method.

A successful charge with another method does not change the customer's default payment method.

## Dunning communications

Commet sends a payment-failure notification when a recurring charge enters dunning. For product-specific messaging, subscribe to these webhooks:

- [`payment.failed`](/docs/webhooks/payment-failed) — a recurring charge failed; use `failureCode`, `failureMessage`, and `recoveryUrl` to explain the next step.
- [`payment.recovered`](/docs/webhooks/payment-recovered) — the outstanding invoice was paid and the subscription returned to `active`.
- [`payment.retry_failed`](/docs/webhooks/payment-retry-failed) — all retries were exhausted and the subscription was canceled or moved to the default plan.

Send your own email, SMS, or in-app message when you need product-specific copy. Do not create a second retry schedule in your app; use Commet's events to close the communication loop.

## Check subscription status

`subscriptions.getActive` returns only an `active` or `trialing` subscription, so list the customer's subscriptions by status to find a `past_due` one:

### TypeScript

```typescript
const { data } = await commet.subscriptions.list({ customerId: 'user_123', status: 'past_due' })

if (data.length > 0) {
  showRecoveryPrompt()
}
```

### Python

```python
from commet import SubscriptionStatus

result = commet.subscriptions.list(customer_id='user_123', status=SubscriptionStatus.PAST_DUE)

if result.data:
    show_recovery_prompt()
```

### Go

```go
customerID := "user_123"
status := commet.SubscriptionStatusPastDue
result, err := client.Subscriptions.List(ctx, &commet.ListSubscriptionsParams{
    CustomerID: &customerID,
    Status:     &status,
})
if err != nil {
    log.Fatal(err)
}
if len(result.Data) > 0 {
    showRecoveryPrompt()
}
```

### Java

```java
var result = commet.subscriptions().list(
    ListSubscriptionsParams.builder()
        .customerId("user_123")
        .status(SubscriptionStatus.PAST_DUE)
        .build()
);

if (!result.data().isEmpty()) {
    showRecoveryPrompt();
}
```

### PHP

```php
use Commet\Enums\SubscriptionStatus;

$result = $commet->subscriptions->list(customerId: 'user_123', status: SubscriptionStatus::PastDue);

if (count($result->data) > 0) {
    showRecoveryPrompt();
}
```

### cURL

```bash
curl "https://commet.co/api/v1/subscriptions?customerId=user_123&status=past_due" \
  -H "x-api-key: $COMMET_API_KEY"
```

## Gate access based on status

Commet keeps serving `past_due` customers during the dunning window — usage and seat events still work. You decide whether to gate your own product on `past_due`. To grant access only while billing is healthy, treat `active` and `trialing` as the access states:

### TypeScript

```typescript
const subscription = await commet.subscriptions.getActive({ customerId: 'user_123' })

const hasAccess = subscription !== null &&
  (subscription.status === 'active' || subscription.status === 'trialing')
```

### Python

```python
subscription = commet.subscriptions.get_active(customer_id='user_123')

has_access = subscription is not None and subscription.status in ('active', 'trialing')
```

### Go

```go
subscription, err := client.Subscriptions.GetActive(ctx, &commet.GetActiveSubscriptionParams{CustomerID: "user_123"})
if err != nil {
    log.Fatal(err)
}
hasAccess := subscription != nil &&
    (subscription.Status == "active" || subscription.Status == "trialing")
```

### Java

```java
var subscription = commet.subscriptions().getActive(GetActiveSubscriptionParams.builder("user_123").build());

boolean hasAccess = subscription != null &&
    (subscription.status() == SubscriptionStatus.ACTIVE ||
        subscription.status() == SubscriptionStatus.TRIALING);
```

### PHP

```php
use Commet\Enums\SubscriptionStatus;

$result = $commet->subscriptions->getActive('user_123');

$hasAccess = $result !== null &&
    in_array($result->status, [SubscriptionStatus::Active, SubscriptionStatus::Trialing], true);
```

### cURL

```bash
curl "https://commet.co/api/v1/subscriptions/active?customerId=user_123" \
  -H "x-api-key: $COMMET_API_KEY"
```

## Recover a subscription programmatically

The SDK exposes three server-side recovery primitives. For `past_due` subscriptions they all operate on the same `outstanding` renewal invoice — none of them void it. `reactivate` also reactivates `canceled` subscriptions.

### Retry the charge server-to-server

`reactivate` charges the subscription's saved payment method. It works on both `past_due` and `canceled` subscriptions, with different effects:

- `past_due`: retries the same outstanding renewal invoice. The billing anchor stays fixed. On success the subscription returns to `active` and `payment.recovered` fires.
- `canceled`: generates a fresh invoice, resets the billing period anchor to now, and charges the saved card. On success the subscription returns to `active` and `subscription.reactivated` fires. When the fresh invoice totals zero, for example under an Offer with a fixed price of 0, it is marked paid without a charge, the subscription returns to `active` at once, and `subscription.reactivated` fires with `invoiceTotal: 0`; a saved payment method is still required. If the plan is no longer available it returns `422 plan_unavailable`; if the plan's latest version doesn't sell the subscription's currency, it returns `422 missing_regional_price`.

```typescript
const result = await commet.subscriptions.reactivate({ id: 'sub_123' })

// result.status === 'succeeded' → the charge settled
// result.status === 'processing' → settlement is pending; wait for payment.recovered
//   (past_due) or subscription.reactivated (canceled) before restoring access
// result.invoiceId → the invoice that was charged
```

On a declined charge or no saved card, the response returns a `recoveryUrl` in the error details — a hosted page where the customer adds a new card and pays. This matters for subscriptions canceled by dunning: they reached `canceled` precisely because the saved card kept failing.

### Send the customer a recovery link

`createRecoveryLink` returns a hosted, signed link so the customer pays the outstanding renewal themselves. Deliver it through your own email, SMS, or dashboard. The link stays payable while the subscription is `past_due` and the renewal is unpaid. If retries run out and the subscription is canceled, the same link still collects that renewal and paying it reactivates the subscription; if the customer already has another open subscription, the link charges nothing.

The [`payment.failed` webhook](/docs/webhooks/payment-failed) already carries a `recoveryUrl`: the checkout URL for a first failed charge, a signed recovery link for a failed renewal. If you consume webhooks, no separate `createRecoveryLink` call is needed.

```typescript
const recovery = await commet.subscriptions.createRecoveryLink({ id: 'sub_123' })

// recovery.url   → hosted payment page
// recovery.token → signed token embedded in the URL
```

### Update the payment method

`updatePaymentMethod` returns a hosted checkout where the customer updates the subscription's default payment method. It works for `active`, `trialing`, and `past_due` subscriptions.

```typescript
const paymentMethodUpdate = await commet.subscriptions.updatePaymentMethod({
  id: 'sub_123',
  successUrl: 'https://yourapp.com/billing',
})

// redirect(paymentMethodUpdate.checkoutUrl)
```

For a `pending_payment` subscription it returns `409` with `subscription_not_active`, as for any other status. After a first failed charge, the customer pays through the subscription's payment checkout instead: the `recoveryUrl` on the [`payment.failed` webhook](/docs/webhooks/payment-failed).

## Self-serve recovery

Customers in `past_due` see their subscription in the [Customer Portal](/docs/customer-portal) with a **Reactivate Subscription** button that opens the checkout for the unpaid renewal. There they can:

- **Retry with their saved method** — useful when the failure was temporary (insufficient funds that are now available, a bank hold that cleared).
- **Pay with another method** — a new card or another method the checkout offers.

A successful retry settles the outstanding invoice, moves the subscription back to `active`, and emits a `payment.recovered` event. A declined manual retry preserves the automatic dunning calendar. Retries with the saved method are limited to 3 per day per subscription.

## Prompt payment update

Redirect customers to the Customer Portal to reactivate:

### TypeScript

```typescript
const portal = await commet.portal.getUrl({ customerId: 'user_123' })

redirect(portal.portalUrl)
```

### Python

```python
portal = commet.portal.get_url(customer_id='user_123')

redirect(portal.portal_url)
```

### Go

```go
customerID := "user_123"
portal, err := client.Portal.GetURL(ctx, &commet.RequestPortalAccessParams{
    CustomerID: &customerID,
})

// redirect(portal.PortalURL)
```

### Java

```java
var portal = commet.portal().getUrl(RequestPortalAccessParams.builder().customerId("user_123").build());

// redirect(portal.portalUrl())
```

### PHP

```php
$portal = $commet->portal->getUrl(customerId: 'user_123');

redirect($portal->portalUrl);
```

### cURL

```bash
curl -X POST https://commet.co/api/v1/portal/sessions \
  -H "x-api-key: $COMMET_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"customerId": "user_123"}'
```
