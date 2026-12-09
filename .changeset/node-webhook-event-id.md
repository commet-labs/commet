---
"@commet/node": patch
---

Webhook payloads now type `id`, the stable event id (`whev_…`) that Commet sends on every delivery and keeps across retries. Deduplicate on `payload.id`, which is also sent as the `X-Commet-Event-Id` header.

`UsageCheck.remaining` for metered features is now `number | null`, matching the API: it is `null` when `unlimited` is true. Code that does arithmetic on it should check `unlimited` or handle `null` first.
