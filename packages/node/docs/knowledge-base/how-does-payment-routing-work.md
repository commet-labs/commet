---
title: Payment Routing
description: How Commet chooses a payment provider by country and why saved payment methods stay on their original connection.
---

For a new checkout, Commet uses the payment connection assigned to the buyer's country, taken from the IP address the checkout is opened from. Payment links and Customer Portal payment-method updates use the customer's billing-address country. If no country route matches, Commet uses the organization's default connection.

Once a subscription stores a payment method, renewals and retries continue through that same connection. Changing a country route or the default affects new selection; it does not copy an existing card between Commet, Stripe, and dLocal.

This means routing is not automatic failover. A provider decline or outage is recorded as a failure. Commet does not silently move the charge to another provider account.

To move an existing customer, collect a new payment method through checkout or the Customer Portal on the intended connection. A portal update collects on the connection now routed for the customer's billing country, so after a routing change it moves the customer. That is a new setup, not a database migration of card credentials.

Use the dashboard under **Settings → Payments** to connect providers, assign countries, and choose the default. Inspect the provider and connection on **Transactions** when diagnosing a payment.

See [Payment Orchestration](/docs/payment-orchestration) for configuration.
