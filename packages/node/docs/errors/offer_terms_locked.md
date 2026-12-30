# offer_terms_locked

The first checkout or subscription that uses the offer locks its benefit, phases, durations and published amounts, before any payment and even while the offer is paused.

- **Error type:** `conflict_error`
- **`code`:** `offer_terms_locked`
- **API version:** `2026-08-27`


## What to do

Create another offer to change locked terms. To add a missing currency, include every published amount unchanged.

The response `message`, `param`, and `details` fields describe the condition observed by the specific operation.

## Retry behavior

Retry with the original terms or create a new offer.

## Correlate the request

Keep the `x-request-id` response header when reporting or investigating this error. Platform records the same identifier in its request event, so Commet can locate the exact execution without customer data or credentials.