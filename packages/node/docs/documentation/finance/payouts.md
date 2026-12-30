---
title: Request a Payout to Your Bank
description: Check the minimum payout for your bank's country and withdraw your available Commet balance without a payout fee.
---

A payout sends your available balance to your bank account. The balance comes from payments processed through your Commet connection. Payments through your own Stripe or dLocal account settle and pay out in that account.

> **Note**
>
> Payouts, payout receipts, and monthly statements are available only in live organizations. Sandbox organizations can test charges and billing, but cannot verify an account, download financial documents, or move funds out.

## How it works

Complete [account verification](/docs/payouts-verification) in your live organization, then open **Payouts** in the sidebar and click **Withdraw funds**.

- **Withdraw funds** shows the minimum for the bank account you select.
- **No payout fee.**
- Money reaches your bank account in **up to 7 business days**.
- Only your **Available balance** can be withdrawn. Pending **Incoming** funds cannot.

## Minimum payout by bank country

For automatic payouts, the minimum depends on where the receiving bank is located. Manual bank transfers have a **$10** minimum in every country.

| Bank country                                                                           | Minimum (USD) |
| -------------------------------------------------------------------------------------- | ------------: |
| Panama                                                                                 |           $50 |
| Albania, Armenia                                                                       |           $40 |
| Azerbaijan, Guyana, Mongolia, Namibia                                                  |           $35 |
| Angola, Bolivia, Bosnia and Herzegovina, El Salvador, Gambia, Laos, Mozambique, Serbia |           $30 |
| Paraguay                                                                               |           $25 |
| Thailand                                                                               |           $20 |
| All other [supported countries](/docs/supported-countries)                             |           $10 |

If you have multiple active accounts, **Withdraw funds** stays disabled until your available balance meets the lowest minimum. The amount you withdraw must meet the minimum for the account you select.

## Availability, deficits, and holds

The **Payouts** page shows your balance in USD (see [Finance Overview](/docs/finance-overview)). **Available balance** is ready to withdraw. **Incoming** shows funds still settling over a 7-day UTC forecast, plus any pending amounts expected after that window or without a confirmed date.

A refund you request is paid from your **Available balance** and is rejected when it does not cover it (see [Your balance must cover the refund](/docs/transactions-refunds-and-retries#your-balance-must-cover-the-refund)). A refund in progress is already set aside, so a withdrawal cannot use that money.

If disputes or refunds Commet makes, such as those for payments reported as fraudulent, exceed your available balance, **Available balance** turns negative (**Deficit from refunds or disputes**). Withdrawals stay blocked while in deficit, and future settled sales cover the negative balance automatically.

While your organization is under review, **Available balance** shows **Held during review** and withdrawals are paused in both the dashboard and the API until the review clears.

## Bank accounts

Open **Payouts → Bank accounts** to manage where Commet sends your money. Your first local bank account is added during [account verification](/docs/payouts-verification) in your organization's country currency. Add another local account with **Add local bank** (**Add account** for US organizations) when available for your country.

Organizations outside the United States can also click **Add US bank** to add a US bank account in USD, choosing **Checking** or **Savings** and **ACH** (1–3 business days) or **Wire** (same day). You can remove these US accounts from **Bank accounts** at any time. When you have more than one active bank account, **Withdraw funds** lets you choose the destination.

If a bank rejects a payout, that account is marked **Needs attention** and cannot be selected for new withdrawals. Once your bank confirms it can receive payouts again, open **Bank accounts** and click **Confirm resolved** to reactivate it.

## Payout statuses and details

Every payout appears in **Payouts** with one of five statuses:

| Status         | Meaning                                        |
| -------------- | ---------------------------------------------- |
| **Pending**    | Requested and queued for processing            |
| **In transit** | Sent and on its way to your bank               |
| **Paid**       | Settled to your bank account                   |
| **Failed**     | Rejected by the bank or could not be completed |
| **Canceled**   | Canceled before completion                     |

When a payout is **Failed** or **Canceled**, the funds return immediately to your **Available balance**.

Click any payout to open its details: the status timeline (**Initiated**, **Submitted**, **In transit**, **Arrived** or **Expected arrival**, or **Rejected**), transfer details (amount sent, fee, date, and destination account), and **Payout receipt → Download** once paid. When a payout settles in a local currency other than USD, the panel also shows the **Currency conversion** breakdown and exchange rate.

## Download receipts and monthly statements

Live organizations with a Commet payout account get two documents (not available in sandbox):

- **Payout receipt:** a PDF for each paid payout. Open the payout in **Payouts** and click **Download** under **Payout receipt**.
- **Monthly statement:** a PDF and a CSV with the opening balance, movements, closing balance, and the available, pending, held, and in-transit amounts. Find them in **Settings → Monthly statements**.

Statements cover a calendar month in UTC and are issued on the 2nd of the following month. A month with no movements and no balance has no statement. Documents exist from their launch onward; earlier payouts and months have none.

Commet emails your organization's notification recipient (set in [Settings → Organization](/docs/organization-settings)) when a payout reaches **Paid** and when each monthly statement is issued on the 2nd of the month (UTC). Each email summarizes the payout or month and links to the dashboard to download the PDF or CSV. No PDF is attached to the email.
