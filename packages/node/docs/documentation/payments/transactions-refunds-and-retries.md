---
title: Transactions, Refunds, and Retries
description: Inspect provider-neutral payment attempts, refund successful charges, and retry failed renewals safely.
---

A transaction is one payment attempt. It records the provider, amount, customer, invoice, status, and lifecycle events without exposing provider credentials.

## Inspect payment attempts

Open **Transactions** to investigate a payment from the dashboard, or list them from your application:

**TypeScript**

```typescript
import { Commet } from "@commet/node";

const commet = new Commet({ apiKey: "ck_xxx" });

const response = await commet.transactions.list();
```

**Python**

```python
from commet import Commet

commet = Commet("ck_xxx")

transactions_list_result = commet.transactions.list()
```

**Go**

```go
client, err := commet.New("ck_xxx")
if err != nil {
	log.Fatal(err)
}
ctx := context.Background()

transactionsListResult, err := client.Transactions.List(ctx, nil)
if err != nil {
	log.Fatal(err)
}
```

**Java**

```java
import co.commet.Commet;
import co.commet.params.ListTransactionsParams;

var commet = Commet.builder().apiKey("ck_xxx").build();

var transactionsListResult = commet.transactions().list(ListTransactionsParams.builder().build());
```

**PHP**

```php
use Commet\Commet;

$commet = new Commet('ck_xxx');

$transactionsListResult = $commet->transactions->list();
```

One invoice can have multiple transactions when a renewal is retried. The original failed transaction remains immutable; a retry creates a new attempt.

`provider` names the processor. `paymentMethod` names the method used for that attempt (`card`, `apple_pay`, `google_pay`, `link`, `mercado_pago`, `oxxo`, or `smartpix`), or is `null` when unknown. It stays tied to the transaction if the customer changes their saved method later.

`subPaymentMethod` describes how a Mercado Pago charge was funded when dLocal reports it: `credit_card`, `debit_card`, `prepaid_card`, `bank_transfer`, or `account_money`. It is `null` when unavailable or unknown. The dashboard also shows the card brand and last four digits when dLocal provides them for that charge.

## Refund a successful transaction

**TypeScript**

```typescript
import { Commet } from "@commet/node";

const commet = new Commet({ apiKey: "ck_xxx" });

const refund = await commet.transactions.refund({ id: "transaction_xxx" });
```

**Python**

```python
from commet import Commet

commet = Commet("ck_xxx")

refund = commet.transactions.refund("transaction_xxx")
```

**Go**

```go
client, err := commet.New("ck_xxx")
if err != nil {
	log.Fatal(err)
}
ctx := context.Background()

refund, err := client.Transactions.Refund(ctx, "transaction_xxx", nil)
if err != nil {
	log.Fatal(err)
}
```

**Java**

```java
import co.commet.Commet;
import co.commet.params.RefundTransactionParams;

var commet = Commet.builder().apiKey("ck_xxx").build();

var refund = commet.transactions().refund(
    "transaction_xxx",
    RefundTransactionParams.builder().build()
);
```

**PHP**

```php
use Commet\Commet;

$commet = new Commet('ck_xxx');

$refund = $commet->transactions->refund(id: 'transaction_xxx');
```

Send `amount`, in the payment currency's smallest unit and tax included, to refund part of the payment, or omit it to refund what remains. The response is the refund with its actual provider-neutral status: `pending`, `requires_action`, `succeeded`, `failed` or `canceled`. Do not grant the refund in your product before the result is confirmed. Handle [`payment.refunded`](/docs/webhooks/payment-refunded) idempotently for downstream access or balance changes.

The subscription and its renewal schedule stay as they were, even when the payment is fully refunded. To end the subscription, [cancel it separately](/docs/manage-subscriptions).

### Your balance must cover the refund

For payments Commet processes, a refund is paid from your **Available balance**. If it does not cover everything the refund debits, the refund is rejected: the customer gets nothing back, your balance does not change, and you can refund the payment later.

- Commet's and the processor's fees are not returned, so refunding a sale in full costs more than that sale added to your balance. Your other sales must cover the difference.
- **Incoming** funds do not count until they settle, and refunds in progress count as already spent.
- A partial refund goes through when your balance covers that part.
- Refunding only the tax does not touch your balance, so it goes through with any balance.
- Sandbox follows the same rule. All your settled test sales count as available, so refunding your only test sale in full is rejected until you make another one.

The dashboard shows the reason in the refund dialog. The API answers `402` with the code `insufficient_balance` and a message with both amounts in USD:

```json
{
  "error": {
    "type": "billing_error",
    "code": "insufficient_balance",
    "message": "Your balance doesn't cover this refund. It needs $12.00 and you have $4.75 available."
  }
}
```

Repeating the request with the same `Idempotency-Key` returns the same `402`. Send a new key once your balance covers the refund.

Payments through your own Stripe or dLocal account are refunded from that account and do not follow this rule.

### Refunds Commet makes

When Commet processes the payment as [Merchant of Record](/docs/merchant-of-record) and the card issuer reports it as fraudulent, Commet automatically refunds what remains of it to avoid a chargeback. The transaction appears as refunded and you receive [`payment.refunded`](/docs/webhooks/payment-refunded). The refunded amount, excluding refunded taxes, is debited from your balance, and Commet's and the processor's fees are not returned. Refunds Commet makes always go through, even when they leave your balance negative.

## Retry a failed renewal

**TypeScript**

```typescript
import { Commet } from "@commet/node";

const commet = new Commet({ apiKey: "ck_xxx" });

const transactionRetry = await commet.transactions.retry({ id: "transaction_xxx" });
```

**Python**

```python
from commet import Commet

commet = Commet("ck_xxx")

transaction_retry = commet.transactions.retry("transaction_xxx")
```

**Go**

```go
client, err := commet.New("ck_xxx")
if err != nil {
	log.Fatal(err)
}
ctx := context.Background()

transactionRetry, err := client.Transactions.Retry(ctx, "transaction_xxx", nil)
if err != nil {
	log.Fatal(err)
}
```

**Java**

```java
import co.commet.Commet;
import co.commet.params.RetryTransactionParams;

var commet = Commet.builder().apiKey("ck_xxx").build();

var transactionRetry = commet.transactions().retry(
    "transaction_xxx",
    RetryTransactionParams.builder().build()
);
```

**PHP**

```php
use Commet\Commet;

$commet = new Commet('ck_xxx');

$transactionRetry = $commet->transactions->retry(id: 'transaction_xxx');
```

Retry is for failed subscription renewals, not arbitrary one-time charges. It keeps the failed attempt for audit and returns the new attempt honestly.

For a past-due subscription, prefer the lifecycle actions in [Handle Failed Payments](/docs/handle-failed-payments) when the customer needs a recovery link or a new payment method.

Provider routing changes do not move a saved payment method. A retry uses the connection already bound to the subscription.
