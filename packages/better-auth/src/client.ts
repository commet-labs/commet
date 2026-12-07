import type { Commet } from "@commet/node";
import type { BetterAuthClientPlugin } from "better-auth";
import type { BetterFetchOption } from "better-auth/client";
import type { commet } from "./index";

type Result<T extends (...args: never[]) => Promise<unknown>> = Awaited<
  ReturnType<T>
>;

/** Response of `GET /commet/subscription`: the active subscription, or null. */
export type CommetActiveSubscription = Result<
  Commet["subscriptions"]["getActive"]
>;
/** Response of `POST /commet/subscription/cancel`. */
export type CommetCanceledSubscription = Result<
  Commet["subscriptions"]["cancel"]
>;
/** One entry of `GET /commet/features`, and the response of `GET /commet/features/:code`. */
export type CommetFeatureAccess = Result<Commet["featureAccess"]["get"]>;
/** Response of `GET /commet/features/:code/check` and `/can-use`. */
export type CommetUsageCheck = Result<Commet["usage"]["check"]>;
/** Response of `POST /commet/usage/track`. */
export type CommetTrackedUsage = Result<Commet["usage"]["track"]>;
/** Response of `GET /commet/seats`. */
export type CommetSeatBalances = Result<
  Commet["seats"]["getAllBalances"]
>["balances"];
/** Response of `POST /commet/seats/add`. */
export type CommetSeatsAdded = Result<Commet["seats"]["add"]>;
/** Response of `POST /commet/seats/remove`. */
export type CommetSeatsRemoved = Result<Commet["seats"]["remove"]>;
/** Response of `POST /commet/seats/set`. */
export type CommetSeatsSet = Result<Commet["seats"]["set"]>;
/** Response of `POST /commet/seats/set-all`. */
export type CommetSeatsSetAll = Result<Commet["seats"]["setAll"]>["data"];

/**
 * Commet client plugin for Better Auth
 *
 * Provides client-side methods to interact with Commet billing features.
 *
 * @example
 * ```typescript
 * import { createAuthClient } from "better-auth/react";
 * import { commetClient } from "@commet/better-auth";
 *
 * export const authClient = createAuthClient({
 *   plugins: [commetClient()]
 * });
 *
 * // Usage - you can always query state directly (no webhooks needed)
 * const { data: subscription } = await authClient.subscription.get();
 * const { data: features } = await authClient.features.list();
 * const { data: canUse } = await authClient.features.canUse("api_calls");
 * await authClient.usage.track({ feature: "api_calls", value: 1 });
 * await authClient.customer.portal(); // Redirect to portal
 * ```
 */
export const commetClient = () => {
  return {
    id: "commet-client",
    $InferServerPlugin: {} as ReturnType<typeof commet>,
    getActions: ($fetch) => {
      return {
        // Customer Portal
        customer: {
          /**
           * Redirect to the Commet customer portal
           */
          portal: async (fetchOptions?: BetterFetchOption) => {
            const res = await $fetch("/commet/portal", {
              method: "GET",
              ...fetchOptions,
            });

            if (res.error) {
              throw new Error(res.error.message);
            }

            const data = res.data as { url: string; redirect: boolean };

            if (data.redirect && typeof window !== "undefined") {
              window.location.href = data.url;
            }

            return data;
          },
        },

        // Subscription management
        subscription: {
          /**
           * Get the current subscription for the authenticated user
           */
          get: async (fetchOptions?: BetterFetchOption) => {
            return $fetch<CommetActiveSubscription>("/commet/subscription", {
              method: "GET",
              ...fetchOptions,
            });
          },

          /**
           * Cancel the subscription
           */
          cancel: async (
            data?: { reason?: string; immediate?: boolean },
            fetchOptions?: BetterFetchOption,
          ) => {
            return $fetch<CommetCanceledSubscription>(
              "/commet/subscription/cancel",
              {
                method: "POST",
                body: data ?? {},
                ...fetchOptions,
              },
            );
          },
        },

        // Feature access
        features: {
          /**
           * List all features for the authenticated user
           */
          list: async (fetchOptions?: BetterFetchOption) => {
            return $fetch<CommetFeatureAccess[]>("/commet/features", {
              method: "GET",
              ...fetchOptions,
            });
          },

          /**
           * Get a specific feature's access/usage
           */
          get: async (code: string, fetchOptions?: BetterFetchOption) => {
            return $fetch<CommetFeatureAccess>(`/commet/features/${code}`, {
              method: "GET",
              ...fetchOptions,
            });
          },

          /**
           * Check if a feature is enabled (boolean check)
           */
          check: async (code: string, fetchOptions?: BetterFetchOption) => {
            return $fetch<CommetUsageCheck>(`/commet/features/${code}/check`, {
              method: "GET",
              ...fetchOptions,
            });
          },

          /**
           * Check if user can use one more unit of a feature.
           * Returns a UsageCheck: `allowed`, `consumptionModel` and the
           * model's balance fields (for metered: `remaining`, `unlimited`,
           * `overageEnabled`, ...).
           */
          canUse: async (code: string, fetchOptions?: BetterFetchOption) => {
            return $fetch<CommetUsageCheck>(
              `/commet/features/${code}/can-use`,
              {
                method: "GET",
                ...fetchOptions,
              },
            );
          },
        },

        // Usage tracking
        usage: {
          /**
           * Track a usage event for the authenticated user
           */
          track: async (
            data: {
              feature: string;
              value?: number;
              idempotencyKey?: string;
              properties?: Record<string, string>;
            },
            fetchOptions?: BetterFetchOption,
          ) => {
            return $fetch<CommetTrackedUsage>("/commet/usage/track", {
              method: "POST",
              body: data,
              ...fetchOptions,
            });
          },
        },

        // Seat management
        seats: {
          /**
           * List all seat balances for the authenticated user
           */
          list: async (fetchOptions?: BetterFetchOption) => {
            return $fetch<CommetSeatBalances>("/commet/seats", {
              method: "GET",
              ...fetchOptions,
            });
          },

          /**
           * Add seats of a specific type
           */
          add: async (
            data: { featureCode: string; count: number },
            fetchOptions?: BetterFetchOption,
          ) => {
            return $fetch<CommetSeatsAdded>("/commet/seats/add", {
              method: "POST",
              body: data,
              ...fetchOptions,
            });
          },

          /**
           * Remove seats of a specific type
           */
          remove: async (
            data: { featureCode: string; count: number },
            fetchOptions?: BetterFetchOption,
          ) => {
            return $fetch<CommetSeatsRemoved>("/commet/seats/remove", {
              method: "POST",
              body: data,
              ...fetchOptions,
            });
          },

          /**
           * Set seats to a specific count
           */
          set: async (
            data: { featureCode: string; count: number },
            fetchOptions?: BetterFetchOption,
          ) => {
            return $fetch<CommetSeatsSet>("/commet/seats/set", {
              method: "POST",
              body: data,
              ...fetchOptions,
            });
          },

          /**
           * Set all seat types at once
           */
          setAll: async (
            seats: Record<string, number>,
            fetchOptions?: BetterFetchOption,
          ) => {
            return $fetch<CommetSeatsSetAll>("/commet/seats/set-all", {
              method: "POST",
              body: { seats },
              ...fetchOptions,
            });
          },
        },
      };
    },
  } satisfies BetterAuthClientPlugin;
};
