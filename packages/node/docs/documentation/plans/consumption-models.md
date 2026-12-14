---
title: Consumption Models
description: Understand the three ways customers consume and pay for features in Commet plans.
---

Every plan uses one consumption model that defines how customers consume features and how they're billed. Models are mutually exclusive.

## The three models

| Model       | Description                                                                  | Example Products            |
| ----------- | ---------------------------------------------------------------------------- | --------------------------- |
| **Metered** | Base price + included usage. Overage charged at period end                   | AWS, Twilio, SendGrid       |
| **Credits** | Base price includes credits. Usage consumes credits. Buy more when exhausted | ChatGPT, Midjourney, Jasper |
| **Balance** | Base price becomes a spending balance. Usage deducts real dollars            | Google Cloud, Anthropic     |

## Metered

Customers pay a base price and get included usage. Overage beyond the included amount is charged at the end of the billing period.

| Feature     | Included     | Overage Price    |
| ----------- | ------------ | ---------------- |
| API Calls   | 10,000/month | $0.01 per call   |
| Storage     | 100 GB       | $0.10 per GB     |
| Email Sends | 50,000/month | $0.001 per email |

## Credits

Customers receive credits with their subscription. Feature usage consumes credits. When credits run out, customers can [buy more credits](/docs/buy-credits), turn on [auto top-up](/docs/buy-credits#top-up-credits-automatically), or wait for the next billing cycle.

| Feature             | Credits per Use |
| ------------------- | --------------- |
| AI Image Generation | 10 credits      |
| AI Text Generation  | 2 credits       |
| AI Voice Synthesis  | 25 credits      |

> **Note**
>
> Plan credits expire at each reset unless the plan rolls them over. Purchased credits never expire, unless the plan [sets an expiry](/docs/buy-credits#expire-purchased-credits) for them.

### Roll over unused plan credits

```typescript
await commet.plans.update({
  id: 'pln_xxx',
  unusedPlanCredits: { type: 'roll_over', maxPlanCredits: 2500 },
})
```

At each reset, the new allocation is added to the unused plan credits instead of replacing them. `maxPlanCredits` caps the total after the reset, including the new allocation; credits above it expire. It must be at least the included credits of every price. `null` means no cap other than 2,147,483,647 credits.

```
Plan grants 1,000 credits per month. maxPlanCredits: 2,500.

Month 1: 800 unused → 800 + 1,000 = 1,800
Month 2: 1,800 unused → 2,800, capped at 2,500. 300 expire.
```

`{ type: 'expire' }` restores the default. Changing it publishes a new [plan version](/docs/plan-versions); each subscription keeps its version's setting until you move it.

A plan change applies the new plan's setting to the credits the customer holds. An immediate change cuts the current period short, so the credits the previous plan gave for that period do not pass: only what the customer holds above that allocation carries over, and the new plan adds its own. A change applied at the end of the period carries every unused plan credit.

```
Pro grants 240 credits per month. The customer holds 400 and upgrades today to Studio, which grants 1,000 and rolls over.

400 − 240 = 160 carried → 160 + 1,000 = 1,160
```

### Limit plan credit spending

```typescript
await commet.plans.update({
  id: 'pln_xxx',
  planCreditLimit: { credits: 100, interval: 'day' },
})
```

`planCreditLimit` caps the plan credits a subscription spends per window: `day` is 24 hours and `week` is 7 days, starting at the time of day of the subscription's billing anchor. Purchased credits are never limited.

An event past the limit uses purchased credits. Without enough, [Track Usage](/docs/track-usage#limit-plan-credit-spending) rejects it with `402 plan_credit_limit_reached`. Changing the limit publishes a new plan version; each subscription keeps its version's limit until you move it.

In the dashboard, open **Plans**, select a credits plan, and edit **Carry-over**, **Credit limit**, or **Buying credits** under **Credit rules**. The changes go into a draft until you publish it.

### Make plan credits unlimited

```bash
curl -X PATCH https://commet.co/api/v1/plans/pln_xxx \
  -H "x-api-key: $COMMET_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "unlimitedPlanCredits": true,
    "planCreditLimit": { "credits": 300, "interval": "day" }
  }'
```

With `unlimitedPlanCredits`, usage never spends plan credits: every event is accepted and still recorded per feature, so you see what each customer consumed. An unlimited plan includes no set amount, so every price includes `0` credits and unused credits can't roll over.

`planCreditLimit` still applies. Past the limit, purchased credits are spent, then usage is rejected with `402 plan_credit_limit_reached` until the next window. Without a limit, purchased credits are never spent, so the plan sells no credits. Automatic top-ups don't run while plan credits are unlimited.

Usage checks, usage events, feature access and the subscription's `credits` report `unlimited: true` and leave out the plan credit numbers. The same field is `unlimitedPlanBalance` on a balance plan. Changing it publishes a new plan version; moving a subscription to an unlimited version at once expires its unused plan credits.

In the dashboard, open **Plans**, select a credits plan, and choose **Unlimited** in **Plan credits** under **What's included**. The change goes into a draft until you publish it.

## Balance

Customers pay a base price that becomes their spending balance. Feature usage costs real money deducted from the balance. Overage is charged at period end.

Balance supports two pricing modes per feature:

| Pricing Mode    | How price is determined                                 | Best for                       |
| --------------- | ------------------------------------------------------- | ------------------------------ |
| **Fixed Price** | You set a price per unit                                | API calls, storage, processing |
| **AI Model**    | Commet calculates from model token prices + your margin | AI-powered features            |

### Fixed pricing

| Feature                     | Cost per Use |
| --------------------------- | ------------ |
| API Call                    | $0.001       |
| Image Processing            | $0.05        |
| Video Encoding (per minute) | $0.10        |

### AI Model pricing

Set a margin percentage instead of a fixed price. Commet looks up the model's token cost and applies your margin automatically. See [AI Token Billing](/docs/ai-token-billing) for details.

## Comparison

| Aspect               | Metered                                                                                                         | Credits                                                 | Balance                                                                            |
| -------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| **When exceeded**    | Overage at period end                                                                                           | Blocked or buy credits                                  | Overage at period end                                                              |
| **Reset behavior**   | Usage resets to 0 each period                                                                                   | Plan credits reset or roll over each period             | Plan balance resets or rolls over each period                                      |
| **Purchased extras** | N/A                                                                                                             | Credits persist, or expire N months after each purchase | Top-ups are kept until the subscription ends, or expire N months after each top-up |
| **Reset frequency**  | Weekly plans reset every 7 days. Monthly, quarterly, semiannual, yearly, one-time, and free plans reset monthly | Same                                                    | Same                                                                               |
| **Customer portal**  | View usage                                                                                                      | Buy credits, set auto top-up                            | Add balance (top-up)                                                               |

## Overage restrictions by plan type

| Plan type                  | Overage                                                                   |
| -------------------------- | ------------------------------------------------------------------------- |
| **Paid plan**              | Fully supported                                                           |
| **Free plan**              | **Not allowed** — usage is blocked at included limits                     |
| **Trial** (on a paid plan) | **Blocked during trial** — activates when the subscription becomes active |

See [Free Plans](/docs/how-do-free-plans-work-without-payment) and [Trials](/docs/how-do-trial-periods-work) for details.

## Learn more

- [How Does Billing Work](/docs/how-does-billing-work)
