---
title: Regional pricing
description: Set plan prices by currency or country and choose when existing subscribers start paying them.
---

You can set regional prices by currency or by country.

| Layer                | Use it for                                                                          |
| -------------------- | ----------------------------------------------------------------------------------- |
| **Currency Pricing** | Define plan, balance, and overage values in one presentment currency                |
| **Country prices**   | Give a country its own currency and prices in a [plan version](/docs/plan-versions) |

## Set currency pricing

```typescript
await commet.plans.setRegionalPricing({
  id: 'pln_pro',
  currency: 'gbp',
  exchangeRate: 0.79,
})
```

With only `currency` and `exchangeRate`, Commet derives every price, included balance, and overage from the USD values. Send `prices` or `features` to set exact amounts instead. Each change publishes a new [plan version](/docs/plan-versions); existing subscribers keep theirs until you move them.

Supported currencies: USD, ARS, BOB, BRL, CAD, CLP, CNY, COP, EUR, GBP, HKD, INR, JPY, KRW, MXN, PEN, PYG, SGD, THB, TWD, and UYU.

A currency applies to the countries that use it. Buyers in the United Kingdom pay in GBP, and EUR covers the euro countries. Buyers in a country without a configured currency pay the USD base price.

## Set prices by country

In the dashboard, the plan's **Regional prices** tab sets prices country by country in a draft:

1. Choose **Add a country** and the currency it pays in, USD included.
2. Set each price **By hand**, or follow the USD base at an exchange rate.
3. Set the country's prices for the add-ons the plan sells, the same way.

Publishing the draft publishes every country together in one plan version. A country missing a price blocks publishing. Through the API, the `countries` block of `PATCH /plans/{id}/drafts/{draftId}` sets the same terms.

A subscriber pays the prices of its own country in its version; a buyer from a country the version doesn't list pays the USD base price. A move to another version keeps a subscription's currency, and a version that doesn't sell it can't receive the subscription unless the move charges it in USD from its next renewal (see [Move subscribers](/docs/plan-versions#move-subscribers)). The same applies when a canceled subscription is reactivated on the latest version of what was bought: if that version doesn't sell its currency, reactivation returns `422 missing_regional_price`.

## Renewals and archived prices

A subscription stores the selected price ID and the plan version. Renewals use the amount in that version. When you archive a price, existing subscriptions keep it and new customers can no longer select it.
