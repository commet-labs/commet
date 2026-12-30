---
title: Finance Overview
description: "How money flows through Commet: available and incoming balances, payouts, monthly statements, and transaction history."
---

The finance module tracks how money flows from customer payments to your bank account: balances, payouts, and transaction history.

Balances and payouts cover the payments processed through your Commet connection. Payments processed through your own Stripe or dLocal account settle and pay out in that account.

## Balance states

The **Payouts** page shows your money in two states, in USD.

| State                 | Description                                                                                                                                                                                                  | Example                   |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------- |
| **Available balance** | Ready to withdraw. Turns negative (**Deficit from refunds or disputes**) when disputes or refunds Commet makes exceed it, and pauses withdrawals (**Held during review**) while your account is under review | $3,400 ready for payout   |
| **Incoming**          | Amounts still settling, with a day-by-day forecast in UTC of when they become available over the next 7 days, plus any pending amounts expected after that period or without a confirmed date                | $1,200 expected this week |

Past payouts, bank accounts, and payout receipts are listed under **[Payouts](/docs/payouts)**. Monthly statements are available in **[Settings → Monthly statements](/docs/payouts#download-receipts-and-monthly-statements)**.

## Payouts

A [payout](/docs/payouts) sends your available balance to your bank account. [Account verification](/docs/payouts-verification) is required before your first one.

The minimum payout is **$10 USD** in most countries. Check the [minimum for your bank's country](/docs/payouts#minimum-payout-by-bank-country) to see if you need to withdraw more. Money reaches your bank account in up to 7 business days.

## Transaction history

Every payment, payout, and status change is recorded as a transaction. Use **Transactions** in the dashboard to view incoming payments from subscriptions and credit purchases, refunds, retries, and real-time status updates. See [Transactions, Refunds, and Retries](/docs/transactions-refunds-and-retries).
