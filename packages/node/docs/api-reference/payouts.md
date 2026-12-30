# Payouts

API version: `2026-08-27`

## addBankAccount

`commet.payouts.addBankAccount(params, options?)`

`POST /payouts/bank-accounts` · operation `add-payout-bank-account`

Add an additional destination bank account to the organization's existing payout account. Country and currency are resolved from the organization. The full account number is never returned — only `last4`.

### Parameters

- `accountNumber` (`string`, required)
- `accountHolderName` (`string`, required)
- `routingNumber` (`string`, optional)
- `accountType` (`"checking" | "savings"`, optional)
- `setDefault` (`boolean`, optional)

### Request options

- `idempotencyKey` (`string`, optional) — Unique key used to safely retry this write for 24 hours without applying it twice.

### Returns

`PayoutBankAccount`

## request

`commet.payouts.request(params, options?)`

`POST /payouts` · operation `request-payout`

Withdraw available balance to the organization's verified payout account. `amount` is in cents (USD, minimum 1000 = $10, higher for banks in some countries, such as 3000 = $30 in El Salvador). The payout is created in `pending` and settles to `paid` asynchronously as provider webhooks arrive.

### Parameters

- `amount` (`number`, required)
- `description` (`string`, optional)

### Request options

- `idempotencyKey` (`string`, optional) — Unique key used to safely retry this write for 24 hours without applying it twice.

### Returns

`Payout`

## completeVerification

`commet.payouts.completeVerification(options?)`

`POST /payouts/verification` · operation `complete-payout-verification`

Deprecated. Complete business and identity verification in the Commet dashboard. This endpoint no longer accepts or processes KYC data.

### Request options

- `idempotencyKey` (`string`, optional) — Unique key used to safely retry this write for 24 hours without applying it twice.

### Returns

`void`
