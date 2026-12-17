# move_already_completed

The move is completed, so nobody is left to move and it cannot be canceled. It stays completed.

- **Error type:** `conflict_error`
- **`code`:** `move_already_completed`
- **API version:** `2026-08-27`


## What to do

Read the move's status before canceling it: a completed move cannot be canceled.

The response `message`, `param`, and `details` fields describe the condition observed by the specific operation.

## Retry behavior

Do not retry: a completed move stays completed.

## Correlate the request

Keep the `x-request-id` response header when reporting or investigating this error. Platform records the same identifier in its request event, so Commet can locate the exact execution without customer data or credentials.