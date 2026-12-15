# market_group_not_found

Markets are deprecated. Looking up a market group always returns this error.

- **Error type:** `not_found_error`
- **`code`:** `market_group_not_found`
- **API version:** `2026-08-27`


## What to do

Use the country prices of a plan version.

The response `message`, `param`, and `details` fields describe the condition observed by the specific operation.

## Retry behavior

Do not retry.

## Correlate the request

Keep the `x-request-id` response header when reporting or investigating this error. Platform records the same identifier in its request event, so Commet can locate the exact execution without customer data or credentials.