---
"@commet/node": minor
"commet": minor
---

Sync the Node SDK and the CLI with the current API `2026-08-27` contract, where Markets and price variants are retired.

- `markets.get`, `markets.list`, `markets.create`, `markets.update` and `markets.delete` are deprecated: `list` returns an empty list, `get` returns 404, and `create`, `update` and `delete` send no body and return 410. `CreateMarketParams` is removed.
- `marketPrices` and `inheritsFromPriceId` on `plans.addPrice` and `plans.updatePrice` are deprecated. Plan prices return `inheritsFromPriceId: null` and an empty `marketPrices`.
- CLI: the `commet markets` commands are deprecated and no longer take flags.

The bundled documentation matches the current contract and guides.
