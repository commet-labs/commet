<div align="center">
  <p align="center">
    <a href="https://commet.co">
      <img src="https://commet.co/logo-bg-dark.png" height="96">
      <h3 align="center">Commet</h3>
    </a>
  </p>
  <p>TypeScript SDK for Commet billing platform</p>

  <a href="https://www.npmjs.com/package/@commet/node"><img alt="NPM version" src="https://img.shields.io/npm/v/@commet/node.svg?style=for-the-badge&labelColor=000000"></a>
  <a href="https://commet.co/docs"><img alt="Documentation" src="https://img.shields.io/badge/docs-SDK-blue.svg?style=for-the-badge&labelColor=000000"></a>
</div>

<br/>

[Commet](https://commet.co) is an all-in-one billing and payments platform for SaaS and AI products. `@commet/node` is the core SDK — use it to manage customers, track usage, handle subscriptions, and more from your server.

## Installation

```bash
npm install @commet/node
```

## Getting Started

### 1. Create a Commet account

Sign up at [commet.co](https://commet.co) and create an organization. Go to **Settings → API Keys** to get your key.

```bash
# .env
COMMET_API_KEY=ck_...
```

### 2. Initialize the SDK

```typescript
import { Commet } from '@commet/node';

const commet = new Commet({
  apiKey: process.env.COMMET_API_KEY!,
});
```

### 3. Start using it

```typescript
// Create a customer
const customer = await commet.customers.create({
  fullName: 'Acme Corp',
  email: 'billing@acme.com'
});

// Subscribe them to a plan
await commet.subscriptions.create({
  customerId: customer.id,
  planCode: 'pro',
  billingInterval: 'yearly',
});

// Track usage events
await commet.usage.track({
  featureCode: 'api_calls',
  value: 1,
  customerId: customer.id
});

// Manage seats
await commet.seats.add({
  customerId: customer.id,
  featureCode: 'admin',
  count: 5
});

// Track durable quota (e.g. projects, tasks)
await commet.quota.add({
  customerId: customer.id,
  featureCode: 'projects',
  count: 5
});

// Read the current quota allowance (held vs included)
const projects = await commet.quota.get({
  customerId: customer.id,
  featureCode: 'projects'
});

// Check feature access
const access = await commet.usage.check({
  customerId: customer.id,
  featureCode: 'api_calls'
});

// Generate customer portal link
const portal = await commet.portal.getUrl({
  customerId: customer.id
});
```

## Offers and selectable pricing

Create reusable country Markets and attach market prices to a base price or an inherited selectable variant:

```typescript
const argentina = await commet.markets.create({
  name: 'Argentina',
  countryCodes: ['AR'],
});

const variant = await commet.plans.addPrice({
  id: 'pln_pro',
  billingInterval: 'monthly',
  inheritsFromPriceId: 'pp_monthly',
  marketPrices: [{
    marketGroupId: argentina.id,
    currency: 'ars',
    price: 1_500_000,
  }],
});

await commet.subscriptions.create({
  customerId: 'cus_123',
  planId: 'pln_pro',
  priceId: variant.id,
});
```

Offers own discount phases. Promo Codes reference compatible Offers instead of duplicating discount fields:

```typescript
const offer = await commet.offers.create({
  name: 'First three months at 25% off',
  phases: [{ type: 'percentage', percentage: 2500, durationCycles: 3 }],
});

await commet.promoCodes.create({
  code: 'LAUNCH25',
  offerId: offer.id,
});
```

Omitting `priceId` preserves default price resolution and still applies Currency Pricing and Markets. A subscription keeps the selected price identity and renews from that catalog price's current value.

## Billing config as code

Use the [Commet CLI](https://www.npmjs.com/package/commet) to keep your features and plans in a `commet.config.ts` file:

```bash
npm install -g commet
commet login
commet link
commet pull   # writes commet.config.ts from your organization
commet push   # applies commet.config.ts to your organization
```

`commet pull` writes the config file only. It does not generate types: plan, feature and seat codes in SDK calls are typed as `string`.

## Update notifications

During local development, the SDK checks npm once per process and warns when a newer `@commet/node` version is available. The check never runs in production or CI and does not block SDK initialization. Set `COMMET_NO_UPDATE_CHECK=1` to disable it.

## Documentation

The version-matched reference is installed at `node_modules/@commet/node/docs/README.md`. It includes the generated API and webhook contracts used by this release.

Visit [commet.co/docs](https://commet.co/docs) for:

- Complete API reference
- Advanced usage examples
- Error handling
- Best practices

## Resources

- [CLI Documentation](https://commet.co/docs)
- [SDK Reference](https://commet.co/docs)
- [GitHub](https://github.com/commet-labs/commet)
- [Issues](https://github.com/commet-labs/commet/issues)

## License

MIT
