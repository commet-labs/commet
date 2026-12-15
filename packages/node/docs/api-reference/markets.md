# Markets

API version: `2026-08-27`

## get

`commet.markets.get(params)`

`GET /markets/{id}` · operation `get-market`

Deprecated. Markets are no longer available. Always returns 404.

### Parameters

- `id` (`string`, required)

### Returns

`Market`

## update

`commet.markets.update(params, options?)`

`PATCH /markets/{id}` · operation `update-market`

Deprecated. Markets are no longer available. Always returns 410 without changing anything.

### Parameters

- `id` (`string`, required)

### Request options

- `idempotencyKey` (`string`, optional) — Unique key used to safely retry this write for 24 hours without applying it twice.

### Returns

`void`

## delete

`commet.markets.delete(params, options?)`

`DELETE /markets/{id}` · operation `delete-market`

Deprecated. Markets are no longer available. Always returns 410 without changing anything.

### Parameters

- `id` (`string`, required)

### Returns

`void`

## list

`commet.markets.list()`

`GET /markets` · operation `list-markets`

Deprecated. Markets are no longer available. Always returns an empty list.

### Returns

`{ object: "list"; data: Array<Market>; hasMore: boolean; nextCursor?: string }`

## create

`commet.markets.create(options?)`

`POST /markets` · operation `create-market`

Deprecated. Markets are no longer available. Always returns 410 without changing anything.

### Request options

- `idempotencyKey` (`string`, optional) — Unique key used to safely retry this write for 24 hours without applying it twice.

### Returns

`void`
