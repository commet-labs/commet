import type { RequestOptions } from "../types/common";
import type { DeletedOffer, Offer } from "../types/models";
import type { CommetHTTPClient } from "../utils/http";

export interface GetOfferParams {
  id: string;
}

export interface UpdateOfferParams {
  id: string;
  name: string;
  phases: Array<{
    type: "percentage" | "amount_off" | "fixed_price";
    /** Cycles the phase lasts. `null` for a phase that never ends, which must be the last phase. */
    durationCycles: number | null;
    /** Unit the phase duration is counted in. Only a fixed-price phase may set it, because its amount is declared rather than derived from the plan. Defaults to the plan's own billing interval. */
    durationInterval?:
      | "weekly"
      | "monthly"
      | "quarterly"
      | "semiannual"
      | "yearly"
      | null;
    /** Discount in basis points. 5000 means 50%. Required when `type` is `percentage`. Ignored when `type` is `amount_off` or `fixed_price`. */
    percentage?: number;
    /** Each currency at most once, including a USD value. Each amount off is greater than 0. Required when `type` is `amount_off`. Ignored when `type` is `percentage` or `fixed_price`. */
    amounts?: Array<{
      /** One of usd, ars, brl, clp, cop, pen, uyu, pyg, bob, mxn, cad, eur, gbp, jpy, cny, krw, hkd, sgd, twd, inr, thb, in any case. */
      currency: string;
      /** Amount in the currency's minor unit (for example, cents for USD). */
      amount: number;
    }>;
    /** Each currency at most once, including a USD value. Each price meets its currency's minimum charge, unless every price is 0 (a gifted phase). Required when `type` is `fixed_price`. Ignored when `type` is `percentage` or `amount_off`. */
    prices?: Array<{
      /** One of usd, ars, brl, clp, cop, pen, uyu, pyg, bob, mxn, cad, eur, gbp, jpy, cny, krw, hkd, sgd, twd, inr, thb, in any case. */
      currency: string;
      /** Amount in the currency's minor unit (for example, cents for USD). */
      amount: number;
    }>;
  }>;
  metadata?: Record<string, unknown>;
  startsAt?: string | null;
  /** After `startsAt`. */
  endsAt?: string | null;
  active?: boolean;
  /** Plans the offer is limited to: it cannot be applied to a subscription on another plan, and an applied offer ends when the subscriber changes to one. An empty list removes the limit. Omit to keep the current limit. Each entry is a plan ID (`pln_…`) or a plan code. */
  planIds?: Array<string>;
  /** Billing interval the offer is limited to: it cannot be applied to a subscription on another interval, and an applied offer ends when the subscriber changes to one. Null removes the limit. Omit to keep the current limit. */
  billingInterval?:
    | "weekly"
    | "monthly"
    | "quarterly"
    | "semiannual"
    | "yearly"
    | "one_time"
    | null;
}

export interface DeleteOfferParams {
  id: string;
}

export interface ListOffersParams {
  cursor?: string;
  limit?: number;
  active?: boolean;
}

export interface CreateOfferParams {
  name: string;
  phases: Array<{
    type: "percentage" | "amount_off" | "fixed_price";
    /** Cycles the phase lasts. `null` for a phase that never ends, which must be the last phase. */
    durationCycles: number | null;
    /** Unit the phase duration is counted in. Only a fixed-price phase may set it, because its amount is declared rather than derived from the plan. Defaults to the plan's own billing interval. */
    durationInterval?:
      | "weekly"
      | "monthly"
      | "quarterly"
      | "semiannual"
      | "yearly"
      | null;
    /** Discount in basis points. 5000 means 50%. Required when `type` is `percentage`. Ignored when `type` is `amount_off` or `fixed_price`. */
    percentage?: number;
    /** Each currency at most once, including a USD value. Each amount off is greater than 0. Required when `type` is `amount_off`. Ignored when `type` is `percentage` or `fixed_price`. */
    amounts?: Array<{
      /** One of usd, ars, brl, clp, cop, pen, uyu, pyg, bob, mxn, cad, eur, gbp, jpy, cny, krw, hkd, sgd, twd, inr, thb, in any case. */
      currency: string;
      /** Amount in the currency's minor unit (for example, cents for USD). */
      amount: number;
    }>;
    /** Each currency at most once, including a USD value. Each price meets its currency's minimum charge, unless every price is 0 (a gifted phase). Required when `type` is `fixed_price`. Ignored when `type` is `percentage` or `amount_off`. */
    prices?: Array<{
      /** One of usd, ars, brl, clp, cop, pen, uyu, pyg, bob, mxn, cad, eur, gbp, jpy, cny, krw, hkd, sgd, twd, inr, thb, in any case. */
      currency: string;
      /** Amount in the currency's minor unit (for example, cents for USD). */
      amount: number;
    }>;
  }>;
  metadata?: Record<string, unknown>;
  startsAt?: string | null;
  /** After `startsAt`. */
  endsAt?: string | null;
  active?: boolean;
  /** Plans the offer is limited to: it cannot be applied to a subscription on another plan, and an applied offer ends when the subscriber changes to one. An empty list removes the limit. Omit to keep the current limit. Each entry is a plan ID (`pln_…`) or a plan code. */
  planIds?: Array<string>;
  /** Billing interval the offer is limited to: it cannot be applied to a subscription on another interval, and an applied offer ends when the subscriber changes to one. Null removes the limit. Omit to keep the current limit. */
  billingInterval?:
    | "weekly"
    | "monthly"
    | "quarterly"
    | "semiannual"
    | "yearly"
    | "one_time"
    | null;
}

export class OffersResource {
  constructor(private httpClient: CommetHTTPClient) {}

  /** Retrieve reusable offer terms by public ID. */
  async get(params: GetOfferParams, options?: RequestOptions): Promise<Offer> {
    const { id } = params;
    return this.httpClient.get(`/offers/${id}`, undefined, options);
  }

  /** Update an offer. Prices, benefits, phase order and durations can change until a checkout or subscription first uses the offer, before any payment; a promo code on a new subscription counts once the customer opens the checkout, and a prepayment once it is paid. After that they stay locked, even if the offer is paused or the checkout is abandoned. Include all published prices unchanged when adding missing currencies to a used offer. Replacing or omitting locked terms returns 409 offer_terms_locked. Create another offer for different terms. Accepted applications keep their original terms. */
  async update(
    params: UpdateOfferParams,
    options?: RequestOptions,
  ): Promise<Offer> {
    const { id, ...rest } = params;
    return this.httpClient.patch(`/offers/${id}`, rest, options);
  }

  /** Soft-delete an Offer. Existing applications and their accepted terms remain available for billing and audit. */
  async delete(
    params: DeleteOfferParams,
    options?: RequestOptions,
  ): Promise<DeletedOffer> {
    const { id } = params;
    return this.httpClient.delete(`/offers/${id}`, undefined, options);
  }

  /** List reusable offer terms. Offers are independent from plans, prices, eligibility, and distribution channels. */
  async list(
    params?: ListOffersParams,
    options?: RequestOptions,
  ): Promise<{
    object: "list";
    data: Array<Offer>;
    hasMore: boolean;
    nextCursor?: string;
  }> {
    return this.httpClient.get("/offers", params, options);
  }

  /** Create reusable offer terms. An offer applies to any plan and billing interval unless `planIds` or `billingInterval` limit it. Terms can change until a checkout or subscription first uses the offer. */
  async create(
    params: CreateOfferParams,
    options?: RequestOptions,
  ): Promise<Offer> {
    return this.httpClient.post("/offers", params, options);
  }
}
