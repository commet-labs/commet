# payment_failed

The operation could not complete its payment or required tax calculation.

- **Error type:** `billing_error`
- **`code`:** `payment_failed`
- **API version:** `2026-08-27`


## What to do

Follow the operation-specific response message and details to correct the payment method, provider condition, or tax calculation failure. When a card is declined on a plan change, a purchase that sent successUrl or a one-time charge, details.checkoutUrl is a link where the customer pays it with another method. When the provider refuses the charge of a plan change, the message carries the provider's reason, and when the payment method was declined details.declineCode carries the decline code.

The response `message`, `param`, and `details` fields describe the condition observed by the specific operation.

## Retry behavior

Do not loop on the same failure. Retry only when the response permits it or after correcting the reported condition.

## Correlate the request

Keep the `x-request-id` response header when reporting or investigating this error. Platform records the same identifier in its request event, so Commet can locate the exact execution without customer data or credentials.