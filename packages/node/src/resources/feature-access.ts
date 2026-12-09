import type { RequestOptions } from "../types/common";
import type { FeatureAccess, FeatureAccessFallback } from "../types/models";
import { type CommetHTTPClient, isCommetUnavailable } from "../utils/http";

export interface GetFeatureAccessParams {
  code: string;
  customerId: string;
}

export interface ListFeatureAccessParams {
  customerId: string;
}

export class FeatureAccessResource {
  constructor(private httpClient: CommetHTTPClient) {}

  /** Get one feature's access and current usage for a customer. To evaluate a prospective consumption, use POST /usage/check. When Commet does not answer (a 5xx, a timeout or a network error after the retries), the SDK returns FeatureAccessFallback with allowed and fallback set to true instead of failing, so an outage never blocks access. */
  async get(
    params: GetFeatureAccessParams,
    options?: RequestOptions,
  ): Promise<FeatureAccess | FeatureAccessFallback> {
    const { code, ...rest } = params;
    try {
      return await this.httpClient.get(
        `/feature-access/${code}`,
        rest,
        options,
      );
    } catch (error) {
      if (!isCommetUnavailable(error)) throw error;
      return { allowed: true, fallback: true, code: params.code };
    }
  }

  /** List a customer's feature access and current usage. */
  async list(
    params: ListFeatureAccessParams,
    options?: RequestOptions,
  ): Promise<{
    object: "list";
    data: Array<FeatureAccess>;
    hasMore: boolean;
    nextCursor?: string;
  }> {
    return this.httpClient.get("/feature-access", params, options);
  }
}
