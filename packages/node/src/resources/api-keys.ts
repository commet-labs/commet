import type { RequestOptions } from "../types/common";
import type { ApiKey, CreatedApiKey, DeletedObject } from "../types/models";
import type { CommetHTTPClient } from "../utils/http";

export interface DeleteApiKeyParams {
  id: string;
}

export interface ListApiKeysParams {
  cursor?: string;
  limit?: number;
}

export interface CreateApiKeyParams {
  name: string;
  expiresInDays?: number;
  permissions?: {
    /** Empty for no access, `read` to read, or `read` and `write`, in either order, to read and write. `write` requires `read`. */
    customer?: Array<"read" | "write">;
    /** Empty for no access, `read` to read, or `read` and `write`, in either order, to read and write. `write` requires `read`. */
    subscription?: Array<"read" | "write">;
    /** Empty for no access, `read` to read, or `read` and `write`, in either order, to read and write. `write` requires `read`. */
    invoice?: Array<"read" | "write">;
    /** Empty for no access, `read` to read, or `read` and `write`, in either order, to read and write. `write` requires `read`. */
    usage?: Array<"read" | "write">;
    /** Empty for no access, `read` to read, or `read` and `write`, in either order, to read and write. `write` requires `read`. */
    seat?: Array<"read" | "write">;
    /** Empty for no access, `read` to read, or `read` and `write`, in either order, to read and write. `write` requires `read`. */
    plan?: Array<"read" | "write">;
    /** Empty for no access, `read` to read, or `read` and `write`, in either order, to read and write. `write` requires `read`. */
    plan_group?: Array<"read" | "write">;
    /** Empty for no access, `read` to read, or `read` and `write`, in either order, to read and write. `write` requires `read`. */
    feature?: Array<"read" | "write">;
    /** Empty for no access, `read` to read, or `read` and `write`, in either order, to read and write. `write` requires `read`. */
    addon?: Array<"read" | "write">;
    /** Empty for no access, `read` to read, or `read` and `write`, in either order, to read and write. `write` requires `read`. */
    credit_pack?: Array<"read" | "write">;
    /** Empty for no access, `read` to read, or `read` and `write`, in either order, to read and write. `write` requires `read`. */
    offer?: Array<"read" | "write">;
    /** Empty for no access, `read` to read, or `read` and `write`, in either order, to read and write. `write` requires `read`. */
    promo_code?: Array<"read" | "write">;
    /** Empty for no access, `read` to read, or `read` and `write`, in either order, to read and write. `write` requires `read`. */
    market_group?: Array<"read" | "write">;
    /** Empty for no access, `read` to read, or `read` and `write`, in either order, to read and write. `write` requires `read`. */
    payment?: Array<"read" | "write">;
    /** Empty for no access, `read` to read, or `read` and `write`, in either order, to read and write. `write` requires `read`. */
    transaction?: Array<"read" | "write">;
    /** Empty for no access, `read` to read, or `read` and `write`, in either order, to read and write. `write` requires `read`. */
    payout?: Array<"read" | "write">;
    /** Empty for no access, `read` to read, or `read` and `write`, in either order, to read and write. `write` requires `read`. */
    test_clock?: Array<"read" | "write">;
    /** Empty for no access, `read` to read, or `read` and `write`, in either order, to read and write. `write` requires `read`. */
    organization?: Array<"read" | "write">;
    /** Empty for no access, `read` to read, or `read` and `write`, in either order, to read and write. `write` requires `read`. */
    api_key?: Array<"read" | "write">;
  };
}

export class ApiKeysResource {
  constructor(private httpClient: CommetHTTPClient) {}

  /** Permanently revoke and delete an API key. */
  async delete(
    params: DeleteApiKeyParams,
    options?: RequestOptions,
  ): Promise<DeletedObject> {
    const { id } = params;
    return this.httpClient.delete(`/api-keys/${id}`, undefined, options);
  }

  /** List API keys with cursor-based pagination. Keys are returned without the full secret. */
  async list(
    params?: ListApiKeysParams,
    options?: RequestOptions,
  ): Promise<{
    object: "list";
    data: Array<ApiKey>;
    hasMore: boolean;
    nextCursor?: string;
  }> {
    return this.httpClient.get("/api-keys", params, options);
  }

  /** Create a full-access or restricted API key. Provide permissions to restrict access; the full key is returned only once. A restricted key with api_key: write may only create restricted keys with the same or fewer permissions, and they expire no later than the key that creates them. */
  async create(
    params: CreateApiKeyParams,
    options?: RequestOptions,
  ): Promise<CreatedApiKey> {
    return this.httpClient.post("/api-keys", params, options);
  }
}
