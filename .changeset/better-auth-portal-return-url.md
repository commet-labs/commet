---
"@commet/better-auth": patch
---

`portal({ returnUrl })` now works. The plugin used to append a `return_url` query parameter to the portal URL, which the portal never reads, so the option did nothing. It now sends `returnUrl` when it creates the portal session. A relative path such as `"/dashboard"` is resolved against your Better Auth `baseURL` (or the request URL), because the API only accepts absolute http(s) URLs.

The client actions are now typed with the `@commet/node` models (`authClient.subscription.get()` returns the active subscription or null, `features.get()` a `FeatureAccess`, `features.canUse()` a `UsageCheck`, and so on) instead of `{}`. The response types are exported as `CommetActiveSubscription`, `CommetFeatureAccess`, `CommetUsageCheck`, `CommetSeatBalances` and friends.

`subscriptions({ plans })`, `PlanMapping` and `CustomerCreateParams.domain` are deprecated. They were never read or sent. Change plans from your server with `commet.subscriptions.changePlan(...)`, and put extra customer data in `metadata`.
