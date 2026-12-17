# already_has_active_subscription

The customer already has a draft, trialing, active, or past-due subscription that blocks creating or reactivating another subscription.

- **Error type:** `conflict_error`
- **`code`:** `already_has_active_subscription`
- **API version:** `2026-08-27`


## What to do

Inspect the existing subscription and continue, recover, cancel, or change it instead of creating a conflicting subscription. When it is past due, details carry its subscriptionId, its status and, while its renewal is unpaid, a recoveryUrl where the customer can pay it.

The response `message`, `param`, and `details` fields describe the condition observed by the specific operation.

## Retry behavior

Do not retry the same subscription creation or reactivation request.

## Correlate the request

Keep the `x-request-id` response header when reporting or investigating this error. Platform records the same identifier in its request event, so Commet can locate the exact execution without customer data or credentials.