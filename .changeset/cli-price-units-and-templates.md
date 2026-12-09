---
"commet": patch
"@commet/node": patch
---

`commet push` and `commet pull` now show plan prices correctly in the diff. Plan prices are in the currency's minor unit (cents for USD), but the diff divided them by 10000, so a $49 plan showed as "$0.49". The `defineConfig` JSDoc now says `PriceDef.amount` is in minor units (`4900` = $49.00), which is what `commet push` sends, and documents `overage.unitPrice` as rate scale (`10000` = $1.00).

`commet create` can now scaffold the `quota` and `webhooks` templates.
