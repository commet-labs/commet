---
title: Taxes
description: How Commet charges tax on your sales, where it applies, and how to choose whether your prices include it.
---

When Commet is the [Merchant of Record](/docs/merchant-of-record) of a sale, it calculates the tax, collects it from your customer, and files it. Sales through your own Stripe or dLocal account never carry tax from Commet.

## Choose who pays the tax

Go to **Settings → Taxes** and choose one option:

| Option                                     | What your customer pays for a $20.00 plan in Spain (21% VAT) |
| ------------------------------------------ | ------------------------------------------------------------ |
| **Add tax on top of your price** (default) | $24.20: your $20.00 price plus $4.20 of tax                  |
| **Include tax in your price**              | $20.00: $16.53 plus $3.47 of tax                             |

Owners and admins can change the option. It applies to new sales and to renewals of existing subscriptions, from the next charge.

> **Note**
>
> With tax on top, customers with an active subscription pay more from their first renewal with tax. Tell them before it starts.

## When it starts

| Charges                                                                                                                                                               | Start date        |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| New sales: first subscription payments, trial conversions, plan changes, reactivations, add-ons, credit purchases, balance top-ups, payment links, and direct charges | December 15, 2026 |
| Renewals, overage, adjustments, resumed subscriptions, and automatic credit top-ups                                                                                   | January 15, 2027  |

## Where Commet charges tax

From the dates above, Commet charges tax by the billing address of your customer in:

- Chile
- Colombia
- Ecuador
- The 27 countries of the European Union
- Mexico
- Peru
- United States, in the states where it applies
- Uruguay

**Settings → Taxes** shows the tax and its rate in the countries where Commet is collecting it and you have customers.

The tax that some banks add to a card payment is a different charge. See [Local Currency Taxes](/docs/local-currency-taxes).

## Sales to businesses

In some countries, a business with a valid tax ID pays no tax:

| Country        | Tax ID     | Business with a valid tax ID |
| -------------- | ---------- | ---------------------------- |
| European Union | VAT number | Pays no tax                  |
| Chile          | RUT        | Pays no tax                  |
| Peru           | RUC        | Pays no tax                  |
| Uruguay        | RUT        | Pays no tax                  |
| Colombia       | NIT        | Pays tax                     |
| Ecuador        | RUC        | Pays tax                     |
| Mexico         | RFC        | Pays tax                     |
| United States  | EIN        | Pays tax                     |

A customer without a tax ID is charged as a consumer. There are three ways to add it:

- **At checkout or on a payment link:** your customer selects **I'm purchasing as a business** and enters the tax ID. The option appears where the tax ID removes the tax.
- **In the [Customer Portal](/docs/customer-portal):** your customer adds it to their billing details.
- **You:** add it to the customer in the dashboard, or send `businessTaxId` when you [create](/docs/api-reference/customers/create-customer) or [update](/docs/api-reference/customers/update-customer) a customer through the API. The customer needs an address, because the tax ID belongs to its country.

To find the customers without one, filter **Customers** by **Tax ID → Missing**.

## Invoices and refunds

Invoices show the tax on its own line. When your prices include tax, the invoice shows **Subtotal excluding tax** and **Tax included**.

A full refund returns the price and the tax. A partial refund returns the tax in proportion to the amount.

If a business adds its tax ID after paying, refund the payment with **Tax only**. Your customer gets the tax back, your balance does not change, and fees are not returned. The option is available when the tax was added on top of your price and nothing from that payment was refunded before. See [Transactions, Refunds, and Retries](/docs/transactions-refunds-and-retries).
