<div align="center">
  <p align="center">
    <a href="https://commet.co">
      <img src="https://commet.co/logo-bg-dark.png" height="96">
      <h3 align="center">@commet/better-auth</h3>
    </a>
  </p>
  <p>Better Auth plugin for Commet billing</p>

  <a href="https://www.npmjs.com/package/@commet/better-auth"><img alt="NPM version" src="https://img.shields.io/npm/v/@commet/better-auth.svg?style=for-the-badge&labelColor=000000"></a>
  <a href="https://commet.co/docs"><img alt="Documentation" src="https://img.shields.io/badge/docs-Better_Auth-blue.svg?style=for-the-badge&labelColor=000000"></a>
</div>

<br/>

Full billing integration between [Better Auth](https://www.better-auth.com) and [Commet](https://commet.co). Auto-create customers on signup, manage subscriptions, check feature access, track usage, and handle seats — all through your auth client.

## Installation

```bash
pnpm add @commet/better-auth @commet/node better-auth
```

## Preparation

Go to your Commet Organization Settings and create an API key. Add it to your environment.

```bash
# .env
COMMET_API_KEY=ck_...
```

## Server Configuration

The Commet plugin comes with several sub-plugins that add functionality to your stack:

- **portal** - Customer portal access
- **subscriptions** - Subscription management
- **features** - Feature access checks
- **usage** - Usage event tracking for metered billing
- **seats** - Seat-based licensing
- **webhooks** - (Optional) Webhook handling

```typescript
import { betterAuth } from "better-auth";
import { commet, portal, subscriptions, features, usage, seats, webhooks } from "@commet/better-auth";
import { Commet } from "@commet/node";

const commetClient = new Commet({
  apiKey: process.env.COMMET_API_KEY!,
});

const auth = betterAuth({
  // ... Better Auth config
  plugins: [
    commet({
      client: commetClient,
      createCustomerOnSignUp: true,
      getCustomerCreateParams: ({ user }) => ({
        fullName: user.name,
        metadata: { source: "signup" }
      }),
      use: [
        portal({ returnUrl: "/dashboard" }),
        subscriptions(),
        features(),
        usage(),
        seats(),
        // Webhooks are OPTIONAL - see note below
        webhooks({
          secret: process.env.COMMET_WEBHOOK_SECRET,
          onSubscriptionActivated: async (payload) => {
            // Handle activation
          },
          onSubscriptionCanceled: async (payload) => {
            // Handle cancellation
          }
        })
      ]
    })
  ]
});
```

## Client Configuration

```typescript
import { createAuthClient } from "better-auth/react";
import { commetClient } from "@commet/better-auth";

export const authClient = createAuthClient({
  plugins: [commetClient()]
});
```

## Note About Webhooks

**Webhooks are completely optional in Commet.** Unlike some billing platforms where you need webhooks to keep state synchronized, with Commet you can always query the current state directly:

```typescript
// Always query current state - no webhooks needed!
const { data: subscription } = await authClient.subscription.get();
const { data: features } = await authClient.features.list();
const { data: canUse } = await authClient.features.canUse("api_calls");
```

Webhooks are only useful if you want to:
- React immediately to changes (e.g., send email on cancellation)
- Avoid polling latency in critical cases
- Logging/auditing of events

## Configuration Options

### Main Plugin Options

```typescript
commet({
  // Required: Commet SDK client instance
  client: commetClient,
  
  // Optional: Auto-create Commet customer on user signup (default: false)
  createCustomerOnSignUp: true,
  
  // Optional: Customize customer creation parameters
  getCustomerCreateParams: ({ user }) => ({
    fullName: user.name,
    metadata: { plan: "starter" }
  }),
  
  // Required: Array of sub-plugins to use
  use: [...]
})
```

### Portal Plugin

```typescript
portal({
  // Optional: where the portal's "return" link sends the customer.
  // A relative path is resolved against your Better Auth baseURL
  // (or the request URL when baseURL is not set).
  returnUrl: "/dashboard" // or "https://app.example.com/dashboard"
})
```

### Subscriptions Plugin

`subscriptions()` takes no options. It exposes the active subscription and cancellation. To change plans, call `commet.subscriptions.changePlan(...)` from `@commet/node` on your server. The old `plans` option was never read and is deprecated.

### Webhooks Plugin

```typescript
webhooks({
  // Required: Webhook secret for signature verification
  secret: process.env.COMMET_WEBHOOK_SECRET,
  
  // Optional handlers
  onSubscriptionCreated: async (payload) => {},
  onSubscriptionActivated: async (payload) => {},
  onSubscriptionCanceled: async (payload) => {},
  onSubscriptionUpdated: async (payload) => {}, // e.g. cancellation scheduled or revoked
  onSubscriptionPlanChanged: async (payload) => {}, // upgrades, downgrades, interval changes
  onPaymentReceived: async (payload) => {},
  onPaymentFailed: async (payload) => {},
  onInvoiceCreated: async (payload) => {},
  onPayload: async (payload) => {} // Catch-all
})
```

## Client Usage Examples

Responses are typed with the `@commet/node` models. The type aliases are exported too (`CommetActiveSubscription`, `CommetFeatureAccess`, `CommetUsageCheck`, `CommetSeatBalances`, ...).

### Customer Portal

```typescript
// Redirect to the Commet customer portal
await authClient.customer.portal();
```

### Subscription Management

```typescript
// Get current subscription
const { data: subscription } = await authClient.subscription.get();
console.log(subscription?.status); // "active", "trialing", etc.

// Cancel subscription
await authClient.subscription.cancel({
  reason: "switching_to_competitor",
  immediate: false // Cancel at end of period
});
```

### Feature Access

```typescript
// List all features
const { data: features } = await authClient.features.list();

// Get specific feature (FeatureAccess: a union keyed by `type`)
const { data: feature } = await authClient.features.get("team_members");
if (feature?.type === "seats") {
  console.log(feature.usage.unitsUsed, feature.usage.includedUnits, feature.usage.remainingUnits);
}

// Check if feature is enabled (boolean)
const { data: check } = await authClient.features.check("custom_branding");
if (!check?.allowed) {
  redirect("/upgrade");
}

// Check if user can use one more unit (UsageCheck)
const { data: canUse } = await authClient.features.canUse("api_calls");
if (!canUse?.allowed) {
  return { error: "Limit reached. Please upgrade." };
}
if (
  canUse.consumptionModel === "metered" &&
  canUse.remaining === 0 &&
  canUse.overageEnabled
) {
  // Show confirmation: "This will incur overage charges"
}
```

### Usage Tracking

```typescript
// Track a usage event
await authClient.usage.track({
  feature: "api_calls",
  value: 1,
  idempotencyKey: `req_${requestId}`,
  properties: {
    endpoint: "/users",
    method: "GET"
  }
});
```

### Seat Management

```typescript
// List all seat balances
const { data: seats } = await authClient.seats.list();

// Add seats
await authClient.seats.add({
  featureCode: "editor",
  count: 5
});

// Remove seats
await authClient.seats.remove({
  featureCode: "editor",
  count: 2
});

// Set specific count
await authClient.seats.set({
  featureCode: "editor",
  count: 10
});

// Set all seat types at once
await authClient.seats.setAll({
  editor: 10,
  viewer: 50
});
```

## API Endpoints

All endpoints are prefixed with `/commet/` to avoid collisions with other plugins.

| Plugin | Endpoint | Method | Description |
|--------|----------|--------|-------------|
| portal | `/commet/portal` | GET | Generates portal URL and redirects |
| subscriptions | `/commet/subscription` | GET | Gets active subscription |
| subscriptions | `/commet/subscription/cancel` | POST | Cancels subscription |
| features | `/commet/features` | GET | Lists all features |
| features | `/commet/features/:code` | GET | Gets a specific feature |
| features | `/commet/features/:code/check` | GET | Checks if feature is enabled |
| features | `/commet/features/:code/can-use` | GET | Checks if user can use +1 |
| usage | `/commet/usage/track` | POST | Tracks usage event |
| seats | `/commet/seats` | GET | Lists seat balances |
| seats | `/commet/seats/add` | POST | Adds seats |
| seats | `/commet/seats/remove` | POST | Removes seats |
| seats | `/commet/seats/set` | POST | Sets seat count |
| seats | `/commet/seats/set-all` | POST | Sets all seat types |
| webhooks | `/commet/webhooks` | POST | Receives webhooks (optional) |

## Resources

- [Commet Documentation](https://commet.co/docs)
- [Better Auth Documentation](https://www.better-auth.com)
- [@commet/node SDK](https://www.npmjs.com/package/@commet/node)

## License

MIT
