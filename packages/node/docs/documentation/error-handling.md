---
title: Error Handling
description: Catch typed API and validation errors in each Commet SDK, configure automatic retries, and keep usage tracking from blocking requests.
---

## Error Classes

### TypeScript

```typescript
import { CommetAPIError, CommetValidationError } from '@commet/node'

try {
  await commet.customers.create({ email: 'invalid' })
} catch (error) {
  if (error instanceof CommetValidationError) {
    console.log(error.validationErrors)
    // { email: ['Invalid email format'] }
  }

  if (error instanceof CommetAPIError) {
    console.log(error.statusCode, error.message)
  }
}
```

### Python

```python
from commet import CommetAPIError, CommetValidationError

try:
    commet.customers.create(email='invalid')
except CommetValidationError as e:
    print(e.validation_errors)
    # { 'email': ['Invalid email format'] }
except CommetAPIError as e:
    print(e.status_code, e)
```

### Go

```go
import (
    "errors"

    "github.com/commet-labs/commet-go/v9"
)

_, err := client.Customers.Create(ctx, &commet.CreateCustomerParams{Email: "invalid"})
if err != nil {
    var validationErr *commet.ValidationError
    if errors.As(err, &validationErr) {
        fmt.Println(validationErr.ValidationErrors)
        // map[email:[Invalid email format]]
    }

    var apiErr *commet.CommetError
    if errors.As(err, &apiErr) {
        fmt.Println(apiErr.StatusCode, apiErr.Message)
    }
}
```

### Java

```java
import co.commet.CommetApiException;
import co.commet.CommetValidationException;
import co.commet.params.CreateCustomerParams;

try {
    commet.customers().create(CreateCustomerParams.builder("invalid").build());
} catch (CommetValidationException e) {
    System.out.println(e.getValidationErrors());
    // { email: [Invalid email format] }
} catch (CommetApiException e) {
    System.out.println(e.getStatusCode() + " " + e.getMessage());
}
```

### PHP

```php
use Commet\Exceptions\ApiException;
use Commet\Exceptions\ValidationException;

try {
    $commet->customers->create(email: 'invalid');
} catch (ValidationException $e) {
    print_r($e->validationErrors);
    // [ 'email' => ['Invalid email format'] ]
} catch (ApiException $e) {
    echo $e->statusCode . ' ' . $e->getMessage();
}
```

| Class                                                                         | Use case                         |
| ----------------------------------------------------------------------------- | -------------------------------- |
| `CommetAPIError` / `CommetApiException` / `ApiException`                      | HTTP errors (4xx, 5xx)           |
| `CommetValidationError` / `CommetValidationException` / `ValidationException` | Invalid input with field details |
| `CommetError` / `CommetException`                                             | Base class for all errors        |

Go exposes `*commet.CommetError` and `*commet.ValidationError` as concrete types — check them with `errors.As`.

## Error Code Reference

Every current API error includes a stable `code` and a version-matched `doc_url` such as [`customer_not_found`](/docs/api-reference/errors/customer_not_found.md). The URL returns a dedicated English Markdown reference with handling and retry guidance for the resolved API version.

Keep the `x-request-id` response header when logging or reporting an error. Commet records the same identifier in Platform, allowing the request to be correlated without including credentials or customer data.

## Rate Limits

Each API key, and each person connected through OAuth, has two limits over a sliding 10-second window. Every request counts toward exactly one of them, so a burst of usage checks never uses up the room your other calls need.

| Limit                         | Routes                                                                                                                                                                                                                                                                          |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1,000 requests per 10 seconds | `POST /v1/usage/events`, `POST /v1/usage/check`, `GET /v1/feature-access`, `GET /v1/feature-access/{code}`, `GET /v1/features/{code}`, `GET /v1/active-addons`, `GET /v1/seats/balance`, `GET /v1/seats/balances`, `GET /v1/subscriptions/active`, `GET /v1/subscriptions/{id}` |
| 300 requests per 10 seconds   | Every other route                                                                                                                                                                                                                                                               |

Every authenticated response carries `RateLimit-Limit`, the limit of the route you called, and `RateLimit-Remaining`. Above the limit the API answers `429` with the code [`rate_limited`](/docs/api-reference/errors/rate_limited.md), plus `RateLimit-Reset` and `Retry-After` in seconds.

## Automatic Retries

Failed requests retry with exponential backoff (1s → 2s → 4s, max 8s).

**Retryable:** 408, 429, 500, 502, 503, 504

Rate limits are the exception to the backoff: a 429 is retried only when the response carries a `Retry-After` header, and the client waits exactly that value (capped at 30s) instead of backing off. A 429 without `Retry-After` is not retried.

### TypeScript

```typescript
const commet = new Commet({
  apiKey: process.env.COMMET_API_KEY!,
  retries: 3,  // default
})
```

### Python

```python
commet = Commet(
    api_key=os.environ['COMMET_API_KEY'],
    retries=3,  # default
)
```

### Go

```go
client, err := commet.New(
    os.Getenv("COMMET_API_KEY"),
    commet.WithRetries(3), // default
)
```

### Java

```java
Commet commet = Commet.builder()
    .apiKey(System.getenv("COMMET_API_KEY"))
    .retries(3) // default
    .build();
```

### PHP

```php
$commet = new Commet(
    apiKey: getenv('COMMET_API_KEY'),
    retries: 3, // default
);
```

## When Commet Does Not Answer

Access checks keep answering through an outage, so a Commet incident doesn't block your customers.

- **Commet can't reach its database.** Usage checks, feature access (one feature or the list), the active subscription, and a subscription by ID repeat the last answer Commet gave to the same request (same customer, feature, and quantity), even a denial, for up to 15 days. A request Commet hasn't answered before gets [`503 service_unavailable`](/docs/api-reference/errors/service_unavailable), and so does every other request. The SDK retries it.
- **The SDK can't get an answer.** When `usage.check` or `featureAccess.get` still fails after the retries with a 5xx, a timeout, or a network error, the SDK returns a fallback answer instead of throwing: `allowed: true`, `fallback: true`, and the feature code you sent (plus the quantity, for `usage.check`). A 4xx still throws.

The fallback answer carries no plan or usage fields, so check for it before reading them:

```typescript
const access = await commet.featureAccess.get({
  code: 'api_calls',
  customerId: 'user_123',
})

if ('fallback' in access) {
  // Commet did not answer, and access.allowed is true
}
```

The other SDKs return `UsageCheckFallback` and `FeatureAccessFallback`. In Go, read them with `AsUsageCheckFallback()` and `AsFeatureAccessFallback()`.

## Non-Blocking Usage

Don't let tracking errors break your app:

### TypeScript

```typescript
commet.usage.track({
  customerId: 'user_123',
  featureCode: 'api_calls',
}).catch(console.error)

// Continue without waiting
```

### Python

```python
try:
    commet.usage.track(customer_id='user_123', feature_code='api_calls')
except Exception as e:
    logger.error(e)

# Continue without waiting
```

### Go

```go
go func() {
    _, err := client.Usage.Track(context.Background(), &commet.TrackUsageParams{
        CustomerID: "user_123",
        FeatureCode: "api_calls",
    })
    if err != nil {
        log.Printf("track failed: %v", err)
    }
}()

// Continue without waiting
```

### Java

```java
CompletableFuture.runAsync(() -> {
    try {
        commet.usage().track(
            TrackUsageParams.builder("api_calls", "user_123").build()
        );
    } catch (Exception e) {
        log.error("track failed", e);
    }
});

// Continue without waiting
```

### PHP

```php
try {
    $commet->usage->track(
        customerId: 'user_123',
        featureCode: 'api_calls',
    );
} catch (\Throwable $e) {
    error_log($e->getMessage());
}

// Continue without waiting
```
