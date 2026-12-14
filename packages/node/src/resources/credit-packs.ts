import type { RequestOptions } from "../types/common";
import type { CreditPackListItem } from "../types/models";
import type { CommetHTTPClient } from "../utils/http";

export interface UpdateCreditPackParams {
  id: string;
}

export interface DeleteCreditPackParams {
  id: string;
}

export class CreditPacksResource {
  constructor(private httpClient: CommetHTTPClient) {}

  /**
   * Deprecated. Credit packs no longer exist and nothing changes. Customers buy credits by quantity at the plan's price per credit.
   * @deprecated
   */
  async update(
    params: UpdateCreditPackParams,
    options?: RequestOptions,
  ): Promise<void> {
    const { id } = params;
    return this.httpClient.patch(`/credit-packs/${id}`, {}, options);
  }

  /**
   * Deprecated. Credit packs no longer exist and nothing changes. Customers buy credits by quantity at the plan's price per credit.
   * @deprecated
   */
  async delete(
    params: DeleteCreditPackParams,
    options?: RequestOptions,
  ): Promise<void> {
    const { id } = params;
    return this.httpClient.delete(`/credit-packs/${id}`, undefined, options);
  }

  /**
   * Deprecated. Always an empty list: customers buy credits by quantity at the plan's price per credit.
   * @deprecated
   */
  async list(): Promise<{
    object: "list";
    data: Array<CreditPackListItem>;
    hasMore: boolean;
    nextCursor?: string;
  }> {
    return this.httpClient.get("/credit-packs");
  }

  /**
   * Deprecated. Credit packs no longer exist and nothing changes. Customers buy credits by quantity at the plan's price per credit.
   * @deprecated
   */
  async create(options?: RequestOptions): Promise<void> {
    return this.httpClient.post("/credit-packs", {}, options);
  }
}
