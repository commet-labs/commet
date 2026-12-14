# credit_pack_not_found

Credit packs no longer exist, so a purchase with a credit pack finds none.

- **Error type:** `not_found_error`
- **`code`:** `credit_pack_not_found`
- **API version:** `2026-08-27`


## What to do

Buy credits by quantity at the plan's price per credit instead.

The response `message`, `param`, and `details` fields describe the condition observed by the specific operation.

## Retry behavior

Do not retry with a credit pack.

## Correlate the request

Keep the `x-request-id` response header when reporting or investigating this error. Platform records the same identifier in its request event, so Commet can locate the exact execution without customer data or credentials.