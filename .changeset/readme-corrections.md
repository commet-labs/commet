---
"@commet/node": patch
"@commet/next": patch
"commet": patch
---

README corrections only, no code changes:

- `@commet/next`: plan changes fire `subscription.plan_changed` (`onSubscriptionPlanChanged`), not `onSubscriptionUpdated`.
- `@commet/node`: the quick start uses one feature code and the created customer's ID, and `apiKey: process.env.COMMET_API_KEY!` compiles under strict TypeScript.
- `@commet/node` and `commet`: `commet pull` writes `commet.config.ts`. It does not generate types, so the READMEs no longer promise autocomplete for plan and feature codes.
- `commet`: the command list now includes `create`, `agents`, `doctor` and the API resource command groups.
