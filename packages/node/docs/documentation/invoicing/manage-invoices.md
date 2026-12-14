---
title: Manage Invoices
description: Review invoices, create adjustments, collect outstanding renewals, send email, and generate PDF links.
---

Use **Invoices** as the accounting view of what a customer owes or paid. Use **Transactions** to inspect each payment attempt that tried to settle an invoice.

## Review invoice state

**TypeScript**

```typescript
import { Commet } from "@commet/node";

const commet = new Commet({ apiKey: "ck_xxx" });

const response = await commet.invoices.list();
```

**Python**

```python
from commet import Commet

commet = Commet("ck_xxx")

invoices_list_result = commet.invoices.list()
```

**Go**

```go
client, err := commet.New("ck_xxx")
if err != nil {
	log.Fatal(err)
}
ctx := context.Background()

invoicesListResult, err := client.Invoices.List(ctx, nil)
if err != nil {
	log.Fatal(err)
}
```

**Java**

```java
import co.commet.Commet;
import co.commet.params.ListInvoicesParams;

var commet = Commet.builder().apiKey("ck_xxx").build();

var invoicesListResult = commet.invoices().list(ListInvoicesParams.builder().build());
```

**PHP**

```php
use Commet\Commet;

$commet = new Commet('ck_xxx');

$invoicesListResult = $commet->invoices->list();
```

Open an invoice in the dashboard to inspect line items, tax, subscription context, payment attempts, and customer details.

## Create an adjustment invoice

**TypeScript**

```typescript
import { Commet } from "@commet/node";

const commet = new Commet({ apiKey: "ck_xxx" });

const invoice = await commet.invoices.createAdjustment({
  customerId: "user_123",
  amount: 5000,
  description: "Customer requested",
});
```

**Python**

```python
from commet import Commet

commet = Commet("ck_xxx")

invoice = commet.invoices.create_adjustment(
    customer_id="user_123",
    amount=5000,
    description="Customer requested",
)
```

**Go**

```go
client, err := commet.New("ck_xxx")
if err != nil {
	log.Fatal(err)
}
ctx := context.Background()

invoice, err := client.Invoices.CreateAdjustment(ctx, &commet.CreateAdjustmentInvoiceParams{
	CustomerID: "user_123",
	Amount: 5000,
	Description: "Customer requested",
})
if err != nil {
	log.Fatal(err)
}
```

**Java**

```java
import co.commet.Commet;
import co.commet.params.CreateAdjustmentInvoiceParams;

var commet = Commet.builder().apiKey("ck_xxx").build();

var invoice = commet.invoices().createAdjustment(
    CreateAdjustmentInvoiceParams.builder("user_123", 5000L, "Customer requested").build()
);
```

**PHP**

```php
use Commet\Commet;

$commet = new Commet('ck_xxx');

$invoice = $commet->invoices->createAdjustment(
    customerId: 'user_123',
    amount: 5000,
    description: 'Customer requested',
);
```

Use a positive amount for an extra charge and a negative amount for a credit. An adjustment invoice is a one-off accounting document; it does not change the plan or future renewals.

## Collect an outstanding invoice

You can't mark an invoice `paid` or `void` by hand. The invoice status endpoint (`PATCH /v1/invoices/{id}/status`, `invoices.updateStatus` in the SDKs) is deprecated and answers `410 endpoint_deprecated` without changing the invoice. An invoice is paid when its charge settles. To collect the outstanding renewal of a `past_due` subscription, reactivate the subscription or send the customer a recovery link:

**TypeScript**

```typescript
import { Commet } from "@commet/node";

const commet = new Commet({ apiKey: "ck_xxx" });

// Retry the charge on the saved payment method
const reactivation = await commet.subscriptions.reactivate({ id: "sub_xxx" });

// Or send the customer a hosted link to pay it
const recoveryLink = await commet.subscriptions.createRecoveryLink({ id: "sub_xxx" });
```

**Python**

```python
from commet import Commet

commet = Commet("ck_xxx")

# Retry the charge on the saved payment method
reactivation = commet.subscriptions.reactivate("sub_xxx")

# Or send the customer a hosted link to pay it
recovery_link = commet.subscriptions.create_recovery_link("sub_xxx")
```

**Go**

```go
client, err := commet.New("ck_xxx")
if err != nil {
	log.Fatal(err)
}
ctx := context.Background()

// Retry the charge on the saved payment method
reactivation, err := client.Subscriptions.Reactivate(ctx, "sub_xxx", nil)
if err != nil {
	log.Fatal(err)
}

// Or send the customer a hosted link to pay it
recoveryLink, err := client.Subscriptions.CreateRecoveryLink(ctx, "sub_xxx", nil)
if err != nil {
	log.Fatal(err)
}
```

**Java**

```java
import co.commet.Commet;
import co.commet.params.CreateSubscriptionRecoveryLinkParams;
import co.commet.params.ReactivateSubscriptionParams;

var commet = Commet.builder().apiKey("ck_xxx").build();

// Retry the charge on the saved payment method
var reactivation = commet.subscriptions().reactivate(
    "sub_xxx",
    ReactivateSubscriptionParams.builder().build()
);

// Or send the customer a hosted link to pay it
var recoveryLink = commet.subscriptions().createRecoveryLink(
    "sub_xxx",
    CreateSubscriptionRecoveryLinkParams.builder().build()
);
```

**PHP**

```php
use Commet\Commet;

$commet = new Commet('ck_xxx');

// Retry the charge on the saved payment method
$reactivation = $commet->subscriptions->reactivate(id: 'sub_xxx');

// Or send the customer a hosted link to pay it
$recoveryLink = $commet->subscriptions->createRecoveryLink(id: 'sub_xxx');
```

`reactivate` charges the saved payment method; `createRecoveryLink` returns a hosted page where the customer pays with any method. Both settle the same outstanding invoice. See [Handle failed payments](/docs/handle-failed-payments#recover-a-subscription-programmatically) for the responses and errors.

## Send or download

**TypeScript**

```typescript
import { Commet } from "@commet/node";

const commet = new Commet({ apiKey: "ck_xxx" });

const sentInvoice = await commet.invoices.send({ id: "inv_xxx" });
```

**Python**

```python
from commet import Commet

commet = Commet("ck_xxx")

sent_invoice = commet.invoices.send("inv_xxx")
```

**Go**

```go
client, err := commet.New("ck_xxx")
if err != nil {
	log.Fatal(err)
}
ctx := context.Background()

sentInvoice, err := client.Invoices.Send(ctx, "inv_xxx", nil)
if err != nil {
	log.Fatal(err)
}
```

**Java**

```java
import co.commet.Commet;
import co.commet.params.SendInvoiceParams;

var commet = Commet.builder().apiKey("ck_xxx").build();

var sentInvoice = commet.invoices().send("inv_xxx", SendInvoiceParams.builder().build());
```

**PHP**

```php
use Commet\Commet;

$commet = new Commet('ck_xxx');

$sentInvoice = $commet->invoices->send(id: 'inv_xxx');
```

**TypeScript**

```typescript
import { Commet } from "@commet/node";

const commet = new Commet({ apiKey: "ck_xxx" });

const invoiceDownload = await commet.invoices.getDownloadUrl({ id: "inv_xxx" });
```

**Python**

```python
from commet import Commet

commet = Commet("ck_xxx")

invoice_download = commet.invoices.get_download_url("inv_xxx")
```

**Go**

```go
client, err := commet.New("ck_xxx")
if err != nil {
	log.Fatal(err)
}
ctx := context.Background()

invoiceDownload, err := client.Invoices.GetDownloadURL(ctx, "inv_xxx", nil)
if err != nil {
	log.Fatal(err)
}
```

**Java**

```java
import co.commet.Commet;
import co.commet.params.DownloadInvoiceParams;

var commet = Commet.builder().apiKey("ck_xxx").build();

var invoiceDownload = commet.invoices().getDownloadUrl(
    "inv_xxx",
    DownloadInvoiceParams.builder().build()
);
```

**PHP**

```php
use Commet\Commet;

$commet = new Commet('ck_xxx');

$invoiceDownload = $commet->invoices->getDownloadUrl(id: 'inv_xxx');
```

The PDF link is signed and expires after seven days. Generate it when the customer requests the document instead of storing a long-lived public URL.

For automatic renewal and overage timing, read [Invoices and Billing Cycles](/docs/invoices-and-billing-cycles).
