# Promo Codes

API version: `2026-08-27`

## get

`commet.promoCodes.get(params)`

`GET /promo-codes/{id}` · operation `get-promo-code`

Retrieve a promo code by its public ID or by the code customers enter, in any letter case.

### Parameters

- `id` (`string`, required)

### Returns

`PromoCode`

## update

`commet.promoCodes.update(params, options?)`

`PATCH /promo-codes/{id}` · operation `update-promo-code`

Update a promo code's billing interval, redemption limits, expiration, active status, or plan restrictions.

### Parameters

- `id` (`string`, required)
- `billingInterval` (`"weekly" | "monthly" | "quarterly" | "semiannual" | "yearly" | "one_time" | null`, optional)
- `maxRedemptions` (`number | null`, optional)
- `expiresAt` (`string | null`, optional)
- `active` (`boolean`, optional)
- `planIds` (`Array<string>`, optional) — Each entry is a plan ID (`pln_…`) or a plan code.
- `firstPurchaseOnly` (`boolean`, optional) — Whether the code only applies to a customer's first purchase: one with no paid invoice above zero and no paid subscription.

### Request options

- `idempotencyKey` (`string`, optional) — Unique key used to safely retry this write for 24 hours without applying it twice.

### Returns

`PromoCode`

## list

`commet.promoCodes.list(params?)`

`GET /promo-codes` · operation `list-promo-codes`

List promo codes with cursor-based pagination.

### Parameters

- `cursor` (`string`, optional)
- `limit` (`number`, optional)

### Returns

`{ object: "list"; data: Array<PromoCode>; hasMore: boolean; nextCursor?: string }`

## create

`commet.promoCodes.create(params, options?)`

`POST /promo-codes` · operation `create-promo-code`

Create a distribution code for an existing Offer with one or more sequential discount phases. The code owns redemption restrictions.

### Parameters

- `code` (`string`, required)
- `offerId` (`string`, required)
- `billingInterval` (`"weekly" | "monthly" | "quarterly" | "semiannual" | "yearly" | "one_time" | null`, optional)
- `maxRedemptions` (`number`, optional)
- `expiresAt` (`string`, optional)
- `planIds` (`Array<string>`, optional) — Each entry is a plan ID (`pln_…`) or a plan code.
- `firstPurchaseOnly` (`boolean`, optional) — Whether the code only applies to a customer's first purchase: one with no paid invoice above zero and no paid subscription. Defaults to false.

### Request options

- `idempotencyKey` (`string`, optional) — Unique key used to safely retry this write for 24 hours without applying it twice.

### Returns

`PromoCode`
