# Portal

API version: `2026-08-27`

## getUrl

`commet.portal.getUrl(params?, options?)`

`POST /portal/sessions` · operation `request-portal-access`

Generate a customer portal URL. Exactly one identifier (email or customerId) is required.

### Parameters

- `email` (`string`, optional) — Required unless `customerId` is sent. Cannot be combined with `customerId`.
- `customerId` (`string`, optional) — Required unless `email` is sent. Cannot be combined with `email`.
- `returnUrl` (`string`, optional)

### Request options

- `idempotencyKey` (`string`, optional) — Unique key used to safely retry this write for 24 hours without applying it twice.

### Returns

`PortalAccess`
