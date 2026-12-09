# Feature Access

API version: `2026-08-27`

## get

`commet.featureAccess.get(params)`

`GET /feature-access/{code}` · operation `get-feature-access`

Get one feature's access and current usage for a customer. To evaluate a prospective consumption, use POST /usage/check. When Commet does not answer (a 5xx, a timeout or a network error after the retries), the SDK returns FeatureAccessFallback with allowed and fallback set to true instead of failing, so an outage never blocks access.

### Parameters

- `code` (`string`, required)
- `customerId` (`string`, required)

### Returns

`FeatureAccess`

`FeatureAccessFallback` when Commet does not answer.

## list

`commet.featureAccess.list(params)`

`GET /feature-access` · operation `list-feature-access`

List a customer's feature access and current usage.

### Parameters

- `customerId` (`string`, required)

### Returns

`{ object: "list"; data: Array<FeatureAccess>; hasMore: boolean; nextCursor?: string }`
