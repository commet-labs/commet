# market_group_in_use

This error applied to a market group referenced by prices or subscriptions before Markets were retired.

- **Error type:** `conflict_error`
- **`code`:** `market_group_in_use`
- **API version:** `2026-08-27`


## What to do

Remove the market group deletion request.

The response `message`, `param`, and `details` fields describe the condition observed by the specific operation.

## Retry behavior

Do not retry.

## Correlate the request

Keep the `x-request-id` response header when reporting or investigating this error. Platform records the same identifier in its request event, so Commet can locate the exact execution without customer data or credentials.