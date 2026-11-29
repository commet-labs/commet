import * as fs from "node:fs";
import * as path from "node:path";
import { select } from "@inquirer/prompts";
import chalk from "chalk";
import { apiRequest, BASE_URL } from "./api";
import { loadAuth } from "./config";
import type { CliError } from "./output";
import { promptTheme } from "./prompt-theme";
import { getClientInfoHeader, getUserAgent } from "./telemetry";

const ORGANIZATION_NAME_MAX_LENGTH = 36;

export interface SandboxOrganization {
  id: string;
  name: string;
}

export interface ClaimLink {
  url: string;
  expiresAt: string;
}

export type ResolvedSandbox =
  | { kind: "session"; apiKey: string; organization: SandboxOrganization }
  | {
      kind: "provisioned";
      apiKey: string;
      organization: SandboxOrganization;
      liveOrganizationId: string;
      claim: ClaimLink;
    };

type Result<T> = { ok: true; value: T } | { ok: false; error: CliError };

interface ProvisionResponse {
  organization: { id: string; name: string };
  sandbox: { id: string; name: string };
  apiKeys: { sandbox: string };
  claim: ClaimLink;
}

function isInteractive(): boolean {
  return process.stdin.isTTY === true;
}

export function organizationNameForProject(projectRoot: string): string {
  const packageJsonPath = path.join(projectRoot, "package.json");
  const packageName = fs.existsSync(packageJsonPath)
    ? (
        JSON.parse(fs.readFileSync(packageJsonPath, "utf8")) as {
          name?: string;
        }
      ).name
    : undefined;
  const name = packageName?.trim() || path.basename(projectRoot);
  return name.slice(0, ORGANIZATION_NAME_MAX_LENGTH);
}

async function chooseSandboxOrganization(
  requestedOrganization: string | undefined,
): Promise<Result<SandboxOrganization & { slug: string }>> {
  const organizationsResult = await apiRequest<{
    organizations: Array<{
      id: string;
      name: string;
      slug: string;
      mode: "live" | "sandbox";
    }>;
  }>(`${BASE_URL}/api/cli/organizations`);
  if (organizationsResult.error || !organizationsResult.data) {
    return {
      ok: false,
      error: {
        code: organizationsResult.error?.code ?? "organizations_unavailable",
        message: "Failed to fetch organizations",
      },
    };
  }

  const sandboxes = organizationsResult.data.organizations.filter(
    (organization) => organization.mode === "sandbox",
  );
  if (sandboxes.length === 0) {
    return {
      ok: false,
      error: {
        code: "no_sandbox_organization",
        message: "No sandbox organizations found",
        action: "open https://commet.co and create an organization",
      },
    };
  }

  if (requestedOrganization) {
    const match = sandboxes.find(
      (organization) =>
        organization.slug === requestedOrganization ||
        organization.id === requestedOrganization,
    );
    return match
      ? { ok: true, value: match }
      : {
          ok: false,
          error: {
            code: "organization_not_found",
            message: `Organization "${requestedOrganization}" not found. Available: ${sandboxes.map((organization) => organization.slug).join(", ")}`,
          },
        };
  }

  if (sandboxes.length === 1) return { ok: true, value: sandboxes[0]! };

  if (!isInteractive()) {
    return {
      ok: false,
      error: {
        code: "organization_required",
        message: `Organization is required. Available: ${sandboxes.map((organization) => organization.slug).join(", ")}`,
        action: "pass --org <slug>",
      },
    };
  }

  const organizationId = await select({
    message: "Sandbox organization:",
    choices: sandboxes.map((organization) => ({
      name: `${organization.name} ${chalk.dim(`(${organization.slug})`)}`,
      value: organization.id,
    })),
    theme: promptTheme,
  });
  return {
    ok: true,
    value: sandboxes.find(
      (organization) => organization.id === organizationId,
    )!,
  };
}

async function sandboxFromSession(
  requestedOrganization: string | undefined,
  apiKeyName: string,
): Promise<Result<ResolvedSandbox>> {
  const chosen = await chooseSandboxOrganization(requestedOrganization);
  if (!chosen.ok) return chosen;

  const keyResult = await apiRequest<{ apiKey: string }>(
    `${BASE_URL}/api/cli/api-keys`,
    {
      method: "POST",
      body: JSON.stringify({
        organizationId: chosen.value.id,
        name: apiKeyName,
      }),
    },
  );
  if (keyResult.error || !keyResult.data) {
    return {
      ok: false,
      error: {
        code: keyResult.error?.code ?? "api_key_not_created",
        message: "Failed to create a sandbox API key",
      },
    };
  }

  return {
    ok: true,
    value: {
      kind: "session",
      apiKey: keyResult.data.apiKey,
      organization: { id: chosen.value.id, name: chosen.value.name },
    },
  };
}

async function provisionSandbox(
  organizationName: string,
  idempotencyKey: string,
): Promise<Result<ResolvedSandbox>> {
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}/api/v1/provision`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": idempotencyKey,
        "User-Agent": getUserAgent(),
        "commet-client-info": getClientInfoHeader(),
      },
      body: JSON.stringify({ name: organizationName }),
    });
  } catch (error) {
    return {
      ok: false,
      error: {
        code: "network_error",
        message: error instanceof Error ? error.message : "Network error",
      },
    };
  }

  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as {
      message?: string;
    };
    return {
      ok: false,
      error: {
        code: `provision_failed_${response.status}`,
        message:
          body.message ??
          `Creating the organization failed with status ${response.status}`,
      },
    };
  }

  const provisioned = (await response.json()) as ProvisionResponse;
  return {
    ok: true,
    value: {
      kind: "provisioned",
      apiKey: provisioned.apiKeys.sandbox,
      organization: provisioned.sandbox,
      liveOrganizationId: provisioned.organization.id,
      claim: provisioned.claim,
    },
  };
}

export async function resolveSandboxWithoutKey(options: {
  organizationName: string;
  idempotencyKey: string;
  requestedOrganization: string | undefined;
  apiKeyName: string;
  beforeProvisioning: () => void;
}): Promise<Result<ResolvedSandbox>> {
  if (loadAuth()) {
    return sandboxFromSession(
      options.requestedOrganization,
      options.apiKeyName,
    );
  }
  options.beforeProvisioning();
  return provisionSandbox(options.organizationName, options.idempotencyKey);
}

export type ClaimLinkReissue =
  | { status: "reissued"; claim: ClaimLink }
  | { status: "already_claimed" }
  | { status: "not_pending" };

export async function reissueClaimLink(
  sandboxApiKey: string,
): Promise<Result<ClaimLinkReissue>> {
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}/api/v1/claim-link`, {
      method: "POST",
      headers: {
        "x-api-key": sandboxApiKey,
        "User-Agent": getUserAgent(),
        "commet-client-info": getClientInfoHeader(),
      },
    });
  } catch (error) {
    return {
      ok: false,
      error: {
        code: "network_error",
        message: error instanceof Error ? error.message : "Network error",
      },
    };
  }

  if (response.status === 409) {
    return { ok: true, value: { status: "already_claimed" } };
  }
  if (response.status === 404) {
    return { ok: true, value: { status: "not_pending" } };
  }
  if (!response.ok) {
    return {
      ok: false,
      error: {
        code: `claim_link_failed_${response.status}`,
        message: `Issuing a new claim link failed with status ${response.status}`,
      },
    };
  }

  const body = (await response.json()) as { data: ClaimLink };
  return { ok: true, value: { status: "reissued", claim: body.data } };
}
