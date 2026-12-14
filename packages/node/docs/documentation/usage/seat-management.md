---
title: Seat Management
description: Add, remove or set seats with the Commet SDK; seats above the included amount are billed in advance and seats added mid-period are prorated.
---

Seats are per-user licenses that let you charge based on team size. Commet tracks seat changes and bills them automatically: included seats are free, seats above the included amount are billed in advance at the start of each period, and seats added mid-period are prorated from the day they're added.

## Seat components

| Component        | Description                            | Example                     |
| ---------------- | -------------------------------------- | --------------------------- |
| **Feature Code** | Category of user license               | `editor`, `admin`, `viewer` |
| **Count**        | Number of seats to add, remove, or set | `5`, `10`, `50`             |
| **Billing**      | Seats are billed per unit on the plan  | $25/seat/month              |

## Dashboard

Seat features are created in **Features** → **Create Feature** with type **Seats** — the feature's code is what you pass as `featureCode`. Feature codes must be created in the dashboard before use. The **Seats** page shows seat balances and seat events per customer; balances also appear on each customer's subscription detail page.

## Add seats

### TypeScript

```typescript
await commet.seats.add({
  customerId: 'user_123',
  featureCode: 'editor',
  count: 5,
})
```

### Python

```python
commet.seats.add(
    feature_code='editor',
    count=5,
    customer_id='user_123',
)
```

### Go

```go
client.Seats.Add(ctx, &commet.AddSeatsParams{
    FeatureCode: "editor",
    Count:       5,
    CustomerID:  "user_123",
})
```

### Java

```java
commet.seats().add(AddSeatsParams.builder("user_123", "editor", 5).build());
```

### PHP

```php
$commet->seats->add(
    featureCode: 'editor',
    count: 5,
    customerId: 'user_123',
);
```

### cURL

```bash
curl -X POST https://commet.co/api/v1/seats \
  -H "x-api-key: $COMMET_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "customerId": "user_123",
    "featureCode": "editor",
    "count": 5
  }'
```

## Remove seats

### TypeScript

```typescript
await commet.seats.remove({
  customerId: 'user_123',
  featureCode: 'editor',
  count: 2,
})
```

### Python

```python
commet.seats.remove(
    feature_code='editor',
    count=2,
    customer_id='user_123',
)
```

### Go

```go
client.Seats.Remove(ctx, &commet.RemoveSeatsParams{
    FeatureCode: "editor",
    Count:       2,
    CustomerID:  "user_123",
})
```

### Java

```java
commet.seats().remove(RemoveSeatsParams.builder("user_123", "editor", 2).build());
```

### PHP

```php
$commet->seats->remove(
    featureCode: 'editor',
    count: 2,
    customerId: 'user_123',
);
```

### cURL

```bash
curl -X POST https://commet.co/api/v1/seats/remove \
  -H "x-api-key: $COMMET_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "customerId": "user_123",
    "featureCode": "editor",
    "count": 2
  }'
```

Seats cannot go below zero — removing more than the current count will fail.

## Set exact count

Use `set` when syncing seat counts from your system.

### TypeScript

```typescript
await commet.seats.set({
  customerId: 'user_123',
  featureCode: 'editor',
  count: 10,
})
```

### Python

```python
commet.seats.set(
    feature_code='editor',
    count=10,
    customer_id='user_123',
)
```

### Go

```go
client.Seats.Set(ctx, &commet.SetSeatsParams{
    FeatureCode: "editor",
    Count:       10,
    CustomerID:  "user_123",
})
```

### Java

```java
commet.seats().set(SetSeatsParams.builder("user_123", "editor", 10).build());
```

### PHP

```php
$commet->seats->set(
    featureCode: 'editor',
    count: 10,
    customerId: 'user_123',
);
```

### cURL

```bash
curl -X PUT https://commet.co/api/v1/seats \
  -H "x-api-key: $COMMET_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "customerId": "user_123",
    "featureCode": "editor",
    "count": 10
  }'
```

## Set all feature codes

Use `setAll` to sync multiple feature codes at once. Useful when your system tracks all roles and you want a single call to reconcile.

### TypeScript

```typescript
await commet.seats.setAll({
  customerId: 'user_123',
  seats: { editor: 5, viewer: 20, admin: 2 },
})
```

### Python

```python
commet.seats.set_all(
    seats={'editor': 5, 'viewer': 20, 'admin': 2},
    customer_id='user_123',
)
```

### Go

```go
client.Seats.SetAll(ctx, &commet.BulkSetSeatsParams{
    Seats:      map[string]int{"editor": 5, "viewer": 20, "admin": 2},
    CustomerID: "user_123",
})
```

### Java

```java
commet.seats().setAll(
    BulkSetSeatsParams.builder("user_123", Map.of("editor", 5L, "viewer", 20L, "admin", 2L)).build()
);
```

### PHP

```php
$commet->seats->setAll(
    seats: ['editor' => 5, 'viewer' => 20, 'admin' => 2],
    customerId: 'user_123',
);
```

### cURL

```bash
curl -X PUT https://commet.co/api/v1/seats/bulk \
  -H "x-api-key: $COMMET_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "customerId": "user_123",
    "seats": { "editor": 5, "viewer": 20, "admin": 2 }
  }'
```

## Get balance

### TypeScript

```typescript
const balance = await commet.seats.getBalance({
  customerId: 'user_123',
  featureCode: 'editor',
})
```

### Python

```python
balance = commet.seats.get_balance(
    feature_code='editor',
    customer_id='user_123',
)
```

### Go

```go
balance, err := client.Seats.GetBalance(ctx, &commet.GetSeatBalanceParams{
    FeatureCode: "editor",
    CustomerID:  "user_123",
})
```

### Java

```java
var balance = commet.seats().getBalance(GetSeatBalanceParams.builder("user_123", "editor").build());
```

### PHP

```php
$balance = $commet->seats->getBalance(
    featureCode: 'editor',
    customerId: 'user_123',
);
```

### cURL

```bash
curl "https://commet.co/api/v1/seats/balance?customerId=user_123&featureCode=editor" \
  -H "x-api-key: $COMMET_API_KEY"
```

Pass either a Commet ID (`cus_xxx`) or your external ID as `customerId`. One active subscription per customer is required.

## Get all balances

Returns balances for every feature code on the customer's active subscription.

### TypeScript

```typescript
const balances = await commet.seats.getAllBalances({
  customerId: 'user_123',
})
// {
//   balances: {
//     editor: { current: 3, asOf: '2026-09-07T12:00:00.000Z' },
//     viewer: { current: 8, asOf: '2026-09-07T12:00:00.000Z' },
//   },
//   object: 'seat_balance_collection',
//   livemode: false,
// }
```

### Python

```python
balances = commet.seats.get_all_balances(
    customer_id='user_123',
)
```

### Go

```go
balances, err := client.Seats.GetAllBalances(ctx, &commet.GetAllSeatBalancesParams{
    CustomerID: "user_123",
})
```

### Java

```java
var balances = commet.seats().getAllBalances(GetAllSeatBalancesParams.builder("user_123").build());
```

### PHP

```php
$balances = $commet->seats->getAllBalances(
    customerId: 'user_123',
);
```

### cURL

```bash
curl "https://commet.co/api/v1/seats/balances?customerId=user_123" \
  -H "x-api-key: $COMMET_API_KEY"
```

## Learn more

- [How Does Seat-Based Billing Work](/docs/how-does-seat-based-billing-work)
