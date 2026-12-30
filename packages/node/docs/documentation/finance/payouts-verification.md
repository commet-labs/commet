---
title: Account Verification
description: Verify your Individual or Company account in the dashboard to enable Commet payouts, then add bank accounts and withdraw funds.
---

Organizations using their own payment connection can start accepting payments right away. Commet-managed payment processing stays unavailable until merchant review and identity verification are complete.

> **Note**
>
> Payout verification is unavailable in sandbox. Switch to your live organization before submitting business, identity, document, or bank details.

## How it works

Open **Payouts** in the sidebar of your live organization (available in [88 supported countries](/docs/supported-countries)). Until your account is approved, it opens the five-step verification flow:

1. **Business:** pick your country, describe your business and products, enter a publicly reachable HTTPS website URL, and choose your expected revenue range and referral source. Your country locks once verification is submitted to the payment provider; contact support to change it afterward.
2. **Identity:** switch between **Individual** and **Company** and enter the details required for your country (see below).
3. **Document:** upload a clear photo or scan of the front of a government-issued ID (passport, driver's license, or national ID card; JPEG, PNG, or PDF, up to 10 MB).
4. **Bank account:** add a local bank account in your organization's country and currency, and accept the Connected Account Agreement. Organizations outside the United States can add a US USD bank account later in [Payouts → Bank accounts](/docs/payouts#bank-accounts).
5. **Submit:** send your information for merchant review and partner verification. If the provider flags specific fields or needs a clearer ID, **Submit** lets you fix those fields or upload a new document and retry directly.

Review usually finishes within 24 hours, though some checks take longer. Your sandbox stays available in the meantime, and Commet notifies you once approved.

## Individual vs Company

| Step             | Individual                                                                                                                                                                                     | Company                                                                                                         |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| **Identity**     | Legal name, date of birth, phone number, residential address, and personal ID: last 4 digits of SSN (`ssnLast4`) in the United States, or full national ID (`idNumber`) in all other countries | Legal tax ID for your country, authorized representative's first and last name, and registered business address |
| **Document**     | Front of passport, driver's license, or national ID card (JPEG, PNG, or PDF, max 10 MB)                                                                                                        | Same, for the authorized representative                                                                         |
| **Bank account** | Local bank account in your country's currency (holder name, account number, plus routing number or account type when required by your country)                                                 | Same, for the company                                                                                           |

## Security

Verification details are collected in the Commet dashboard and submitted to the payment provider for KYC review. The API never returns full bank account numbers, only `last4`.

## Manage payouts with the SDK

After completing verification in the dashboard, you can add local destination bank accounts and withdraw your balance through the API.

### Verification API

`POST /api/v1/payouts/verification` is deprecated and no longer accepts or processes KYC data. Authenticated requests return `410 Gone` with the `endpoint_deprecated` error code.

> **Warning**
>
> Do not send business, identity, document, or bank information to this endpoint. Complete verification under **Payouts** in your live organization instead.

```json
{
  "error": {
    "code": "endpoint_deprecated",
    "message": "The payout verification API is deprecated. Complete KYC in the Commet dashboard."
  }
}
```

### Add a bank account

`POST /api/v1/payouts/bank-accounts` adds a **local bank account** to your organization's payout account. Country and currency come from your organization, and the response only returns `last4`.

To add a US bank account in USD from outside the United States, use [Payouts → Bank accounts](/docs/payouts#bank-accounts) in the dashboard.

### TypeScript

```typescript
const account = await commet.payouts.addBankAccount({
  accountNumber: '000123456789',
  accountHolderName: 'Jane Doe',
  routingNumber: '110000000',
  accountType: 'checking',
  setDefault: true,
})
```

### Python

```python
account = commet.payouts.add_bank_account(
    account_number="000123456789",
    account_holder_name="Jane Doe",
    routing_number="110000000",
    account_type="checking",
    set_default=True,
)
```

### Go

```go
account, err := client.Payouts.AddBankAccount(ctx, &commet.AddPayoutBankAccountParams{
    AccountNumber:     "000123456789",
    AccountHolderName: "Jane Doe",
})
```

### Java

```java
var account = commet.payouts().addBankAccount(
    AddPayoutBankAccountParams.builder("000123456789", "Jane Doe")
        .routingNumber("110000000")
        .accountType("checking")
        .setDefault(true)
        .build()
);
```

### PHP

```php
$account = $commet->payouts->addBankAccount(
    accountNumber: '000123456789',
    accountHolderName: 'Jane Doe',
    routingNumber: '110000000',
    accountType: 'checking',
    setDefault: true,
);
```

### cURL

```bash
curl -X POST https://commet.co/api/v1/payouts/bank-accounts \
  -H "x-api-key: $COMMET_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "accountNumber": "000123456789",
    "accountHolderName": "Jane Doe",
    "routingNumber": "110000000",
    "accountType": "checking",
    "setDefault": true
  }'
```

### Request a payout

`POST /api/v1/payouts` withdraws from your available balance to your organization's **default payout destination**. To select a different active bank account (such as a US USD bank account added from outside the United States), request the withdrawal from **Payouts → Withdraw funds** in the dashboard.

Send `amount` in USD cents. The minimum is `1000` (USD 10) and can be higher depending on the [receiving bank's country](/docs/payouts#minimum-payout-by-bank-country). For example, an automatic payout to El Salvador requires at least `3000` (USD 30). If Stripe manages the destination for your Express account, the API minimum is `1000` (USD 10).

If the amount is below the minimum, the API returns `400 validation_error` for `amount` without creating a payout.

The payout starts in `pending` and settles asynchronously (`in_transit` → `paid`, or `failed`/`canceled` returning the funds to your available balance). Requests return `403` in sandbox or while payouts are held during review.

### TypeScript

```typescript
const payout = await commet.payouts.request({
  amount: 50000,
  description: 'March payout',
})
```

### Python

```python
payout = commet.payouts.request(amount=50000, description="March payout")
```

### Go

```go
description := "March payout"
payout, err := client.Payouts.Request(ctx, &commet.RequestPayoutParams{
    Amount:      50000,
    Description: &description,
})
```

### Java

```java
var payout = commet.payouts().request(
    RequestPayoutParams.builder(50000).description("March payout").build()
);
```

### PHP

```php
$payout = $commet->payouts->request(amount: 50000, description: 'March payout');
```

### cURL

```bash
curl -X POST https://commet.co/api/v1/payouts \
  -H "x-api-key: $COMMET_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"amount": 50000, "description": "March payout"}'
```
