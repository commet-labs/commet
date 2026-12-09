# Usage

API version: `2026-08-27`

## check

`commet.usage.check(params, options?)`

`POST /usage/check` · operation `check-usage-availability`

Check if a customer can consume a feature before actual consumption. Returns availability and cost estimates based on the plan's consumption model. When Commet does not answer (a 5xx, a timeout or a network error after the retries), the SDK returns UsageCheckFallback with allowed and fallback set to true instead of failing, so an outage never blocks access.

### Parameters

- `customerId` (`string`, required)
- `featureCode` (`string`, required)
- `quantity` (`number`, optional)

### Returns

`UsageCheck`

`UsageCheckFallback` when Commet does not answer.

## track

`commet.usage.track(params, options?)`

`POST /usage/events` · operation `track-usage`

Track a usage event for a metered feature. Deducts from balance/credits if applicable.

### Parameters

- `featureCode` (`string`, required)
- `customerId` (`string`, required)
- `eventId` (`string`, optional)
- `timestamp` (`string`, optional)
- `properties` (`Array<{ property: string; value: string }>`, optional)
- `model` (`string`, optional) — Required when `inputTokens`, `outputTokens`, `cacheReadTokens` or `cacheWriteTokens` is sent. Cannot be combined with `value`.
- `inputTokens` (`number`, optional) — Required when `model`, `outputTokens`, `cacheReadTokens` or `cacheWriteTokens` is sent. Cannot be combined with `value`.
- `outputTokens` (`number`, optional) — Required when `model`, `inputTokens`, `cacheReadTokens` or `cacheWriteTokens` is sent. Cannot be combined with `value`.
- `value` (`number`, optional) — Defaults to `1` unless `model` is sent. Cannot be combined with `model`, `inputTokens`, `outputTokens`, `cacheReadTokens` or `cacheWriteTokens`.
- `cacheReadTokens` (`number`, optional) — Requires `model`, `inputTokens` and `outputTokens`. Cannot be combined with `value`.
- `cacheWriteTokens` (`number`, optional) — Requires `model`, `inputTokens` and `outputTokens`. Cannot be combined with `value`.

### Request options

- `idempotencyKey` (`string`, optional) — Unique key used to safely retry this write for 24 hours without applying it twice.

### Returns

`UsageEvent`

## set

`commet.usage.set(params, options?)`

`PUT /usage` · operation `set-usage`

Set a metered feature's usage to an exact value for the current period. Use the Idempotency-Key header to make retries safe.

### Parameters

- `customerId` (`string`, required)
- `featureCode` (`string`, required)
- `value` (`number`, required)
- `reason` (`string`, optional)

### Request options

- `idempotencyKey` (`string`, optional) — Unique key used to safely retry this write for 24 hours without applying it twice.

### Returns

`UsageAdjustment`
