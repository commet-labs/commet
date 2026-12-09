import type { Commet } from "@commet/node";

/** Information about the model call whose usage is being reported. */
export interface CommetTrackingContext {
  /**
   * 0-based index of this call among the calls made through the same
   * `tracked(...)` model. A multi-step `generateText` (tool loop) makes one
   * call per step.
   */
  callIndex: number;
  /** The model ID reported to Commet. */
  modelId: string;
  /** The idempotency key sent with this call's usage event, if any. */
  idempotencyKey?: string;
}

export interface CommetAIOptions {
  commet: Commet;
  feature: string;
  customerId: string;
  /**
   * Deduplicates usage events when the same request is retried.
   *
   * Commet rejects a reused key whose event differs, so each model call
   * needs its own key:
   * - A string is used as is for the first call through this wrapped model,
   *   and as `${key}:${callIndex}` for every later call (steps of a tool loop,
   *   or reuse of the wrapped model).
   * - A function receives `{ callIndex }` and returns the key for that call.
   *
   * Create the wrapped model per request so retries of that request produce
   * the same keys.
   */
  idempotencyKey?:
    | string
    | ((context: { callIndex: number }) => string | undefined);
  /**
   * Called when reporting usage to Commet fails. Defaults to `console.warn`,
   * and the model call still succeeds.
   *
   * Throw from this handler to fail the model call instead (the
   * `generateText` promise rejects, or the stream errors), so lost usage is
   * not silent.
   */
  onTrackingError?: (error: Error, context: CommetTrackingContext) => void;
}
