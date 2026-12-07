import type { Commet } from "@commet/node";
import {
  APIError,
  createAuthEndpoint,
  sessionMiddleware,
} from "better-auth/api";

export interface PortalConfig {
  /**
   * Where the portal's "return" link sends the customer.
   *
   * Absolute http(s) URLs are used as is. A relative path such as
   * `"/dashboard"` is resolved against your Better Auth `baseURL` (or, when
   * it is not set, against the URL of the incoming request).
   */
  returnUrl?: string;
}

/**
 * Resolve `returnUrl` to the absolute http(s) URL the Commet API requires.
 * Returns `undefined` when it cannot be resolved.
 */
export function resolveReturnUrl(
  returnUrl: string | undefined,
  base: string | undefined,
): string | undefined {
  if (!returnUrl) {
    return undefined;
  }

  try {
    const url = base ? new URL(returnUrl, base) : new URL(returnUrl);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return undefined;
    }
    return url.toString();
  } catch {
    return undefined;
  }
}

/**
 * Portal plugin - Provides customer portal access
 *
 * Endpoints:
 * - GET /customer/portal - Redirects to the Commet customer portal
 */
export const portal =
  ({ returnUrl }: PortalConfig = {}) =>
  (commet: Commet) => {
    return {
      portal: createAuthEndpoint(
        "/commet/portal",
        {
          method: "GET",
          use: [sessionMiddleware],
        },
        async (ctx) => {
          const userId = ctx.context.session?.user.id;

          if (!userId) {
            throw new APIError("UNAUTHORIZED", {
              message: "You must be logged in to access the customer portal",
            });
          }

          try {
            const resolvedReturnUrl = resolveReturnUrl(
              returnUrl,
              ctx.context.baseURL || ctx.request?.url,
            );

            if (returnUrl && !resolvedReturnUrl) {
              ctx.context.logger.warn(
                `Commet portal returnUrl "${returnUrl}" could not be resolved to an absolute http(s) URL and was ignored`,
              );
            }

            const portalAccess = await commet.portal.getUrl({
              customerId: userId,
              ...(resolvedReturnUrl && { returnUrl: resolvedReturnUrl }),
            });

            return ctx.json({
              url: portalAccess.portalUrl,
              redirect: true,
            });
          } catch (e: unknown) {
            if (e instanceof APIError) {
              throw e;
            }

            if (e instanceof Error) {
              ctx.context.logger.error(
                `Commet portal access failed: ${e.message}`,
              );
            }

            throw new APIError("INTERNAL_SERVER_ERROR", {
              message: "Failed to access customer portal",
            });
          }
        },
      ),
    };
  };
