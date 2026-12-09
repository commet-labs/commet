# subscribers_do_not_fit

Some subscribers do not fit the destination version, so nothing changed and nobody moved. Publishing a draft, creating a move and archiving an experiment return this error.

- **Error type:** `conflict_error`
- **`code`:** `subscribers_do_not_fit`
- **API version:** `2026-08-27`


## What to do

Read details.conflicts: each entry names a subscription and the reasons it does not fit. In changes, send one for each subscription (billingInterval, seatLimit, removeAddonIds or currency) or keepOnVersion: true to leave it on its version. When publishing a draft or archiving an experiment, you can also keep every subscriber on its version. details.fitCount counts the subscribers that already fit and details.leftOut lists those left out of the move.

The response `message`, `param`, and `details` fields describe the condition observed by the specific operation.

## Retry behavior

Retry with the changes; the same request fails the same way.

## Correlate the request

Keep the `x-request-id` response header when reporting or investigating this error. Platform records the same identifier in its request event, so Commet can locate the exact execution without customer data or credentials.