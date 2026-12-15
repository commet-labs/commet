import type { RequestOptions } from "../types/common";
import type { Market } from "../types/models";
import type { CommetHTTPClient } from "../utils/http";

export interface GetMarketParams {
  id: string;
}

export interface UpdateMarketParams {
  id: string;
}

export interface DeleteMarketParams {
  id: string;
}

export class MarketsResource {
  constructor(private httpClient: CommetHTTPClient) {}

  /**
   * Deprecated. Markets are no longer available. Always returns 404.
   * @deprecated
   */
  async get(
    params: GetMarketParams,
    options?: RequestOptions,
  ): Promise<Market> {
    const { id } = params;
    return this.httpClient.get(`/markets/${id}`, undefined, options);
  }

  /**
   * Deprecated. Markets are no longer available. Always returns 410 without changing anything.
   * @deprecated
   */
  async update(
    params: UpdateMarketParams,
    options?: RequestOptions,
  ): Promise<void> {
    const { id } = params;
    return this.httpClient.patch(`/markets/${id}`, {}, options);
  }

  /**
   * Deprecated. Markets are no longer available. Always returns 410 without changing anything.
   * @deprecated
   */
  async delete(
    params: DeleteMarketParams,
    options?: RequestOptions,
  ): Promise<void> {
    const { id } = params;
    return this.httpClient.delete(`/markets/${id}`, undefined, options);
  }

  /**
   * Deprecated. Markets are no longer available. Always returns an empty list.
   * @deprecated
   */
  async list(): Promise<{
    object: "list";
    data: Array<Market>;
    hasMore: boolean;
    nextCursor?: string;
  }> {
    return this.httpClient.get("/markets");
  }

  /**
   * Deprecated. Markets are no longer available. Always returns 410 without changing anything.
   * @deprecated
   */
  async create(options?: RequestOptions): Promise<void> {
    return this.httpClient.post("/markets", {}, options);
  }
}
