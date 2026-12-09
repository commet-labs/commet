# service_unavailable

Platform could not reach its database for a moment, so it did not perform the operation.

- **Error type:** `internal_error`
- **`code`:** `service_unavailable`
- **API version:** `2026-08-27`


## What to do

Nothing changed. Send the same request again after the Retry-After interval.

The response `message`, `param`, and `details` fields describe the condition observed by the specific operation.

## Retry behavior

Retry after the Retry-After interval with the same Idempotency-Key; the key is not used by this response.

## Correlate the request

Keep the `x-request-id` response header when reporting or investigating this error. Platform records the same identifier in its request event, so Commet can locate the exact execution without customer data or credentials.