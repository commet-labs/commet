---
"@commet/ai-sdk": patch
---

`tracked()` no longer sends the same `idempotencyKey` on every model call. Commet rejects a reused key whose usage event differs (`idempotency_key_mismatch`), so every call after the first (each step of a tool loop, or reuse of the wrapped model) went untracked, with only a `console.warn`. The first call still uses the key as is, and later calls use `${key}:${callIndex}`. `idempotencyKey` also accepts a function `({ callIndex }) => string`.

`onTrackingError` now also receives `{ callIndex, modelId, idempotencyKey }`, and the README documents that throwing from it fails the model call, so lost usage does not go unnoticed. The default (warn and continue) is unchanged.
