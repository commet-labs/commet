import type { RequestOptions } from "../types/common";
import type { PromoCode } from "../types/models";
import type { CommetHTTPClient } from "../utils/http";

export interface GetPromoCodeParams {
  id: string;
}

export interface UpdatePromoCodeParams {
  id: string;
  billingInterval?:
    | "weekly"
    | "monthly"
    | "quarterly"
    | "semiannual"
    | "yearly"
    | "one_time"
    | null;
  maxRedemptions?: number | null;
  expiresAt?: string | null;
  active?: boolean;
  /** Each entry is a plan ID (`pln_…`) or a plan code. */
  planIds?: Array<string>;
  /** Whether the code only applies to a customer's first purchase: one with no paid invoice above zero and no paid subscription. */
  firstPurchaseOnly?: boolean;
}

export interface ListPromoCodesParams {
  cursor?: string;
  limit?: number;
}

export interface CreatePromoCodeParams {
  code: string;
  offerId: string;
  billingInterval?:
    | "weekly"
    | "monthly"
    | "quarterly"
    | "semiannual"
    | "yearly"
    | "one_time"
    | null;
  maxRedemptions?: number;
  /** @format date-time */
  expiresAt?: string;
  /** Each entry is a plan ID (`pln_…`) or a plan code. */
  planIds?: Array<string>;
  /** Whether the code only applies to a customer's first purchase: one with no paid invoice above zero and no paid subscription. Defaults to false. */
  firstPurchaseOnly?: boolean;
}

export class PromoCodesResource {
  constructor(private httpClient: CommetHTTPClient) {}

  /** Retrieve a promo code by its public ID or by the code customers enter, in any letter case. */
  async get(
    params: GetPromoCodeParams,
    options?: RequestOptions,
  ): Promise<PromoCode> {
    const { id } = params;
    return this.httpClient.get(`/promo-codes/${id}`, undefined, options);
  }

  /** Update a promo code's billing interval, redemption limits, expiration, active status, or plan restrictions. */
  async update(
    params: UpdatePromoCodeParams,
    options?: RequestOptions,
  ): Promise<PromoCode> {
    const { id, ...rest } = params;
    return this.httpClient.patch(`/promo-codes/${id}`, rest, options);
  }

  /** List promo codes with cursor-based pagination. */
  async list(
    params?: ListPromoCodesParams,
    options?: RequestOptions,
  ): Promise<{
    object: "list";
    data: Array<PromoCode>;
    hasMore: boolean;
    nextCursor?: string;
  }> {
    return this.httpClient.get("/promo-codes", params, options);
  }

  /** Create a distribution code for an existing Offer with one or more sequential discount phases. The code owns redemption restrictions. */
  async create(
    params: CreatePromoCodeParams,
    options?: RequestOptions,
  ): Promise<PromoCode> {
    return this.httpClient.post("/promo-codes", params, options);
  }
}
