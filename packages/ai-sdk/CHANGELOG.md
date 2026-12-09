# @commet/ai-sdk

## 6.1.1

### Patch Changes

- 5f98698: `tracked()` no longer sends the same `idempotencyKey` on every model call. Commet rejects a reused key whose usage event differs (`idempotency_key_mismatch`), so every call after the first (each step of a tool loop, or reuse of the wrapped model) went untracked, with only a `console.warn`. The first call still uses the key as is, and later calls use `${key}:${callIndex}`. `idempotencyKey` also accepts a function `({ callIndex }) => string`.

  `onTrackingError` now also receives `{ callIndex, modelId, idempotencyKey }`, and the README documents that throwing from it fails the model call, so lost usage does not go unnoticed. The default (warn and continue) is unchanged.

## 6.1.0

### Minor Changes

- 36f8771: Ship the complete generated API surface, including customer plan grants, the complete serialized documentation, actionable SDK errors, generated CLI resources, agent setup, and local compatibility diagnostics.

## 6.0.1

### Patch Changes

- 2c6b019: Align the Node SDK and CLI with API `2026-07-31`: replace pricing Market Groups with top-level Markets, make Offers independent from purposes and plan-price associations, and expose target-aware Offer Applications on subscriptions.

## 6.0.0

### Patch Changes

- Updated dependencies [870bc39]
  - @commet/node@8.0.0

## 5.0.0

### Patch Changes

- Updated dependencies [14fddc3]
  - @commet/node@7.0.0

## 4.0.0

### Patch Changes

- Updated dependencies [3d75493]
- Updated dependencies [3bbdf3e]
  - @commet/node@6.0.0

## 3.0.0

### Major Changes

- 7b62b9c: Pin API version to 2026-05-25 with breaking type changes.

  **Breaking changes:**

  - Remove `externalId` from `Customer` response type and all request params — use `customerId` on resources, `id` on customer create
  - Remove `seatType` from `SeatEvent` — use `featureCode`
  - Remove `CustomerContext` — all methods now take `customerId` as a direct param
  - Remove `features.check()` — use `canUse()` instead
  - Rename `subscriptions.get()` to `getActive()`
  - Remove envelope fields (`object`, `livemode`) from response types for 2026-05-25 clients
  - Remove `provider`, `providerFee`, `commetFee`, `orgNetAmount` from `TransactionListItem`
  - Remove `providerChargeId`, `providerPaymentIntentId`, `providerNetAmount`, `presentmentAmount` from `TransactionDetail`
  - `seats.add()` and `seats.remove()` — `count` is now optional, defaults to 1

  **New resources:**

  - `apiKeys` — list, create, delete
  - `invoices` — list, get, createAdjustment, getDownloadUrl, send, updateStatus
  - `transactions` — list, get, refund, retry
  - `promoCodes` — list, get, create, update
  - `planGroups` — list, get, create, update, delete, addPlan, removePlan, reorderPlans

  **New methods on existing resources:**

  - `subscriptions` — list, previewChange, activateAddon, deactivateAddon, adjustBalance, topupBalance, purchaseCredits
  - `plans` — full admin CRUD (create, update, delete, features, prices, visibility, regional pricing)
  - `features` — create, update, delete
  - `addons` — list, get, create, update, delete
  - `creditPacks` — create, update, delete
  - `webhooks` — list, create, delete, test

  **HTTP client improvements:**

  - Idempotency keys auto-generated for POST/PUT/PATCH when retries > 0
  - Enhanced error parsing with `type`, `param`, `doc_url` fields
  - Debug mode via `debug: true` constructor option

## 2.1.0

### Minor Changes

- da80a74: Add integration registry to telemetry headers

  - `@commet/node` exports `registerIntegration(name, version)` and includes an `integrations` array in the `commet-client-info` header
  - `@commet/next`, `@commet/ai-sdk`, and `@commet/better-auth` auto-register on import
  - Server sees which integration packages are in use per request (e.g. `["@commet/next@0.4.2", "@commet/better-auth@3.0.0"]`)
  - Integration versions injected at build time via tsup — no manual tracking

## 2.0.0

### Major Changes

- 56ddb2d: Requires `@commet/node` >= 3.0.0 for API versioning support.

### Patch Changes

- Updated dependencies [184be03]
- Updated dependencies [ed6315a]
  - @commet/node@3.0.0

## 1.0.0

### Patch Changes

- Updated dependencies [01f32b4]
  - @commet/node@2.0.0

## 0.2.5

### Patch Changes

- Updated dependencies [37ded39]
  - @commet/node@1.10.0

## 0.2.4

### Patch Changes

- Updated dependencies [06d0041]
  - @commet/node@1.9.0

## 0.2.3

### Patch Changes

- 4c30dbc: Fix build errors: use customerId consistently across all SDK packages and add better-call as dependency to resolve DTS generation
- Updated dependencies [13e0953]
- Updated dependencies [0b1877d]
  - @commet/node@1.8.0

## 0.2.2

### Patch Changes

- d7f25e1: Improve README documentation across all packages. Add getting started guides, intro descriptions, and consistent header with badges so developers can understand and start using each package directly from the README.
- Updated dependencies [d7f25e1]
  - @commet/node@1.7.1

## 0.2.1

### Patch Changes

- e3a9f5b: Fix token usage tracking timeout in serverless environments. Tracking now runs in the stream's `flush()` phase, ensuring it completes before the HTTP connection closes.

## 0.2.0

### Minor Changes

- ac36992: Rename `commetAI` to `tracked` for better readability. The function wraps an AI SDK model to track token usage, and the name now reflects what it returns: a tracked model.

## 0.1.1

### Patch Changes

- b0b4dea: Add README with installation guide, usage examples, and API reference.
- Updated dependencies [b0b4dea]
  - @commet/node@1.7.0
