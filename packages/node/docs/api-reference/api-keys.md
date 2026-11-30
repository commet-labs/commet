# Api Keys

API version: `2026-08-27`

## delete

`commet.apiKeys.delete(params, options?)`

`DELETE /api-keys/{id}` · operation `delete-api-key`

Permanently revoke and delete an API key.

### Parameters

- `id` (`string`, required)

### Returns

`DeletedObject`

## list

`commet.apiKeys.list(params?)`

`GET /api-keys` · operation `list-api-keys`

List API keys with cursor-based pagination. Keys are returned without the full secret.

### Parameters

- `cursor` (`string`, optional)
- `limit` (`number`, optional)

### Returns

`{ object: "list"; data: Array<ApiKey>; hasMore: boolean; nextCursor?: string }`

## create

`commet.apiKeys.create(params, options?)`

`POST /api-keys` · operation `create-api-key`

Create a full-access or restricted API key. Provide permissions to restrict access; the full key is returned only once. A restricted key with api_key: write may only create restricted keys with the same or fewer permissions, and they expire no later than the key that creates them.

### Parameters

- `name` (`string`, required)
- `expiresInDays` (`number`, optional)
- `permissions` (`{ customer?: Array<"read" | "write">; subscription?: Array<"read" | "write">; invoice?: Array<"read" | "write">; usage?: Array<"read" | "write">; seat?: Array<"read" | "write">; plan?: Array<"read" | "write">; plan_group?: Array<"read" | "write">; feature?: Array<"read" | "write">; addon?: Array<"read" | "write">; credit_pack?: Array<"read" | "write">; offer?: Array<"read" | "write">; promo_code?: Array<"read" | "write">; market_group?: Array<"read" | "write">; payment?: Array<"read" | "write">; transaction?: Array<"read" | "write">; payout?: Array<"read" | "write">; test_clock?: Array<"read" | "write">; organization?: Array<"read" | "write">; api_key?: Array<"read" | "write"> }`, optional)

### Request options

- `idempotencyKey` (`string`, optional) — Unique key used to safely retry this write for 24 hours without applying it twice.

### Returns

`CreatedApiKey`
