import type { RequestOptions } from "../types/common";
import type {
  UsageAdjustment,
  UsageCheck,
  UsageCheckFallback,
  UsageEvent,
} from "../types/models";
import { type CommetHTTPClient, isCommetUnavailable } from "../utils/http";

export interface CheckUsageAvailabilityParams {
  customerId: string;
  featureCode: string;
  quantity?: number;
}

export interface TrackUsageParams {
  featureCode: string;
  customerId: string;
  eventId?: string;
  /** @format date-time */
  timestamp?: string;
  properties?: Array<{
    property: string;
    value: string;
  }>;
  /** Required when `inputTokens`, `outputTokens`, `cacheReadTokens` or `cacheWriteTokens` is sent. Cannot be combined with `value`. */
  model?: string;
  /** Required when `model`, `outputTokens`, `cacheReadTokens` or `cacheWriteTokens` is sent. Cannot be combined with `value`. */
  inputTokens?: number;
  /** Required when `model`, `inputTokens`, `cacheReadTokens` or `cacheWriteTokens` is sent. Cannot be combined with `value`. */
  outputTokens?: number;
  /** Defaults to `1` unless `model` is sent. Cannot be combined with `model`, `inputTokens`, `outputTokens`, `cacheReadTokens` or `cacheWriteTokens`. */
  value?: number;
  /** Requires `model`, `inputTokens` and `outputTokens`. Cannot be combined with `value`. */
  cacheReadTokens?: number;
  /** Requires `model`, `inputTokens` and `outputTokens`. Cannot be combined with `value`. */
  cacheWriteTokens?: number;
}

export interface SetUsageParams {
  customerId: string;
  featureCode: string;
  value: number;
  reason?: string;
}

export class UsageResource {
  constructor(private httpClient: CommetHTTPClient) {}

  /** Check if a customer can consume a feature before actual consumption. Returns availability and cost estimates based on the plan's consumption model. When Commet does not answer (a 5xx, a timeout or a network error after the retries), the SDK returns UsageCheckFallback with allowed and fallback set to true instead of failing, so an outage never blocks access. */
  async check(
    params: CheckUsageAvailabilityParams,
    options?: RequestOptions,
  ): Promise<UsageCheck | UsageCheckFallback> {
    try {
      return await this.httpClient.post("/usage/check", params, options);
    } catch (error) {
      if (!isCommetUnavailable(error)) throw error;
      return {
        allowed: true,
        fallback: true,
        featureCode: params.featureCode,
        quantity: params.quantity ?? 1,
      };
    }
  }

  /** Track a usage event for a metered feature. Deducts from balance/credits if applicable. */
  async track(
    params: TrackUsageParams,
    options?: RequestOptions,
  ): Promise<UsageEvent> {
    return this.httpClient.post("/usage/events", params, options);
  }

  /** Set a metered feature's usage to an exact value for the current period. Use the Idempotency-Key header to make retries safe. */
  async set(
    params: SetUsageParams,
    options?: RequestOptions,
  ): Promise<UsageAdjustment> {
    return this.httpClient.put("/usage", params, options);
  }
}
