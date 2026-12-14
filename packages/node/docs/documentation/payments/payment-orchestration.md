---
title: Payment Orchestration
description: Route payments across Commet and your connected PSPs using country rules, defaults, and provider-bound payment methods.
---

Payment orchestration is the layer that chooses which connected provider handles a payment. Commet supports its own payment rail and your connected Stripe or dLocal accounts through the same billing integration.

## Payment method management

To manage provider connections and routing, open **Settings → Payments** in the Commet dashboard. The page includes the payment routing map, the list of connected providers, country assignments, the default provider, and the **Add payment provider** action.

To inspect a customer's saved method, open **Customers**, select the customer, and view the **Billing** section. Commet only displays non-sensitive details such as the card brand and last four digits. The full payment method stays with the provider that vaulted it.

Customers can update their method through the [Customer Portal](/docs/customer-portal). Commet collects the new method on the connection currently routed for the customer's billing-address country, or on the subscription's connection when the customer has no billing country. After you change routing, a portal update moves that customer to the newly routed connection; until then, renewals keep using the old one.

## Routing rules

In **Settings → Payments**, use **Payment routing** to assign countries to connected providers. You can select individual countries or region presets, then save the assignment. The map and routing list show which provider will handle each country.

Each connected account gets its own countries, including [several Stripe or dLocal accounts](/docs/payment-providers#connect-several-accounts-of-the-same-provider) in one organization. Label them with **Edit alias** to tell them apart.

For a new checkout, Commet routes by the country the buyer opens the checkout from (their IP country) and looks up that country's route. For example, a buyer opening the checkout from Brazil uses the provider assigned to `BR`. A connection pinned with `provider` when you create the subscription overrides the route. Payment links and Customer Portal payment-method updates route by the customer's billing-address country instead.

If a subscription already has a saved payment connection, recurring charges continue through that connection. This preserves the location of the vaulted payment method. When there is no saved connection, Commet uses the country route; when no country is available, it uses the organization's default provider.

## Fallback providers

The **default provider** is the fallback for a checkout that has no country code. Choose it from the provider list in **Settings → Payments**. Commet starts every organization with the Commet provider as the default, so there is a working route until you configure another one.

This default is a routing fallback, not an automatic outage failover. If a provider declines a payment or becomes unavailable, Commet records the failure and exposes the provider's failure code. Automatic retries and recovery links retry the affected billing flow; they do not silently move a saved payment method to another provider.

If you need new traffic to use another provider, connect it and reassign the relevant countries or make it the default for countryless checkouts. Existing subscriptions remain on their stamped connection until the customer completes a new payment-method setup.

## Reuse payment methods

**Coming soon:** reuse a saved payment method across different providers.

Today, a saved payment method belongs to the provider connection that collected it. Commet does not copy card credentials between Stripe, dLocal, and Commet, and a routing change cannot make the same vaulted method chargeable by another provider. Customers must complete a new setup or checkout on the new connection.
