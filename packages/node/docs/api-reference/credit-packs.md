# Credit Packs

API version: `2026-08-27`

## update

`commet.creditPacks.update(params, options?)`

`PATCH /credit-packs/{id}` · operation `update-credit-pack`

Deprecated. Credit packs no longer exist and nothing changes. Customers buy credits by quantity at the plan's price per credit.

### Parameters

- `id` (`string`, required)

### Request options

- `idempotencyKey` (`string`, optional) — Unique key used to safely retry this write for 24 hours without applying it twice.

### Returns

`void`

## delete

`commet.creditPacks.delete(params, options?)`

`DELETE /credit-packs/{id}` · operation `delete-credit-pack`

Deprecated. Credit packs no longer exist and nothing changes. Customers buy credits by quantity at the plan's price per credit.

### Parameters

- `id` (`string`, required)

### Returns

`void`

## list

`commet.creditPacks.list()`

`GET /credit-packs` · operation `list-credit-packs`

Deprecated. Always an empty list: customers buy credits by quantity at the plan's price per credit.

### Returns

`{ object: "list"; data: Array<CreditPackListItem>; hasMore: boolean; nextCursor?: string }`

## create

`commet.creditPacks.create(options?)`

`POST /credit-packs` · operation `create-credit-pack`

Deprecated. Credit packs no longer exist and nothing changes. Customers buy credits by quantity at the plan's price per credit.

### Request options

- `idempotencyKey` (`string`, optional) — Unique key used to safely retry this write for 24 hours without applying it twice.

### Returns

`void`
