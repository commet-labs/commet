---
title: Balance and Top-Ups
description: How a balance plan's allowance resets each period while paid top-ups stay until the subscription ends, and how adjustments change it.
---

A Balance plan includes a monetary allowance that usage draws down. The balance amount is part of the subscription's consumption model; it is not invoice credit.

## What changes the balance?

- A plan reset restores the configured plan amount, or adds it to the unused plan balance when the plan rolls it over.
- A paid top-up charges the saved payment method and adds purchased balance.
- An administrative adjustment adds or removes balance without charging.
- A usage event subtracts the feature's calculated monetary cost.

Plan balance resets monthly for monthly, quarterly, semiannual, yearly, free, and one-time plans. Weekly plans reset every seven days. **A reset only replaces the plan balance. Top-ups are kept until the subscription ends, and usage spends them after the plan balance.**

Use Credits instead when customers buy product-specific units rather than a monetary amount. Use Customer Credits when the goal is to reduce an invoice rather than fund product usage.

Before expensive work, check the current allowance. Track the event only after the work completes and use an idempotency key so retries do not deduct twice.

See [Balance and Top-Ups](/docs/balance-and-top-ups) for dashboard and API steps.
