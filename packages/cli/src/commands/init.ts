import { randomUUID } from "node:crypto";
import * as fs from "node:fs";
import * as path from "node:path";
import chalk from "chalk";
import { Command } from "commander";
import {
  findEnvironmentVariable,
  frameworkEnvironmentFile,
  writeEnvironmentVariable,
} from "../utils/environment-files";
import { updateGitignore } from "../utils/gitignore-updater";
import { exitWithError, isAgentMode } from "../utils/output";
import {
  type ClaimLink,
  organizationNameForProject,
  type ResolvedSandbox,
  reissueClaimLink,
  resolveSandboxWithoutKey,
} from "../utils/sandbox-credentials";
import { installSkills } from "../utils/skills";

const API_KEY_VARIABLE = "COMMET_API_KEY";
const API_KEY_FORMAT = /^(ck|rk)_(sandbox|live)_[A-Za-z0-9]{16,}$/;

interface ProvisionRecord {
  idempotencyKey: string;
}

interface InitOutcome {
  status:
    | "existing_key"
    | "linked_session_sandbox"
    | "created_organization"
    | "claim_link_reissued"
    | "already_claimed";
  environmentFile: string;
  organization?: { id: string; name: string; mode: "sandbox" };
  claim?: ClaimLink;
}

function provisionRecordPath(projectRoot: string): string {
  return path.join(projectRoot, ".commet", "provision.json");
}

function readProvisionRecord(projectRoot: string): ProvisionRecord | null {
  const recordPath = provisionRecordPath(projectRoot);
  if (!fs.existsSync(recordPath)) return null;
  return JSON.parse(fs.readFileSync(recordPath, "utf8")) as ProvisionRecord;
}

function writeProvisionRecord(
  projectRoot: string,
  record: ProvisionRecord,
): void {
  fs.mkdirSync(path.join(projectRoot, ".commet"), { recursive: true });
  fs.writeFileSync(
    provisionRecordPath(projectRoot),
    JSON.stringify(record, null, 2),
    "utf8",
  );
}

function linkSandbox(
  projectRoot: string,
  organization: { id: string; name: string },
): void {
  fs.mkdirSync(path.join(projectRoot, ".commet"), { recursive: true });
  fs.writeFileSync(
    path.join(projectRoot, ".commet", "config.json"),
    JSON.stringify(
      { orgId: organization.id, orgName: organization.name, mode: "sandbox" },
      null,
      2,
    ),
    "utf8",
  );
  updateGitignore(".commet/");
}

function findUsableApiKey(projectRoot: string) {
  const found = findEnvironmentVariable(projectRoot, API_KEY_VARIABLE);
  return found && API_KEY_FORMAT.test(found.value) ? found : undefined;
}

function saveSandbox(
  projectRoot: string,
  sandbox: ResolvedSandbox,
): InitOutcome {
  const environmentFile = frameworkEnvironmentFile(projectRoot);
  writeEnvironmentVariable(
    projectRoot,
    environmentFile,
    API_KEY_VARIABLE,
    sandbox.apiKey,
  );
  updateGitignore(environmentFile);
  linkSandbox(projectRoot, sandbox.organization);

  return {
    status:
      sandbox.kind === "provisioned"
        ? "created_organization"
        : "linked_session_sandbox",
    environmentFile,
    organization: { ...sandbox.organization, mode: "sandbox" },
    ...(sandbox.kind === "provisioned" ? { claim: sandbox.claim } : {}),
  };
}

function report(outcome: InitOutcome): void {
  if (isAgentMode()) {
    console.log(JSON.stringify(outcome));
    return;
  }

  switch (outcome.status) {
    case "existing_key":
      console.log(
        chalk.green(
          `✓ Using the ${API_KEY_VARIABLE} from ${outcome.environmentFile}`,
        ),
      );
      break;
    case "linked_session_sandbox":
      console.log(
        chalk.green(
          `✓ Linked to ${outcome.organization?.name} · sandbox and saved its API key to ${outcome.environmentFile}`,
        ),
      );
      break;
    case "created_organization":
      console.log(
        chalk.green(
          `✓ Created ${outcome.organization?.name} · sandbox and saved its API key to ${outcome.environmentFile}`,
        ),
      );
      break;
    case "claim_link_reissued":
      console.log(chalk.green("✓ Issued a new claim link"));
      break;
    case "already_claimed":
      console.log(chalk.green("✓ This organization was already claimed"));
      break;
  }

  if (outcome.claim) {
    console.log(
      `\nOpen this link to make the organization yours (expires ${outcome.claim.expiresAt}):`,
    );
    console.log(`  ${outcome.claim.url}\n`);
  }
}

async function initializeProject(
  projectRoot: string,
  requestedOrganization: string | undefined,
): Promise<InitOutcome> {
  const provisionRecord = readProvisionRecord(projectRoot);
  const existingKey = findUsableApiKey(projectRoot);

  if (provisionRecord && existingKey) {
    const reissue = await reissueClaimLink(existingKey.value);
    if (!reissue.ok) exitWithError(reissue.error);
    if (reissue.value.status === "reissued") {
      return {
        status: "claim_link_reissued",
        environmentFile: existingKey.source,
        claim: reissue.value.claim,
      };
    }
    if (reissue.value.status === "already_claimed") {
      return { status: "already_claimed", environmentFile: existingKey.source };
    }
  }

  if (existingKey) {
    return { status: "existing_key", environmentFile: existingKey.source };
  }

  const idempotencyKey = provisionRecord?.idempotencyKey ?? randomUUID();
  const sandbox = await resolveSandboxWithoutKey({
    organizationName: organizationNameForProject(projectRoot),
    idempotencyKey,
    requestedOrganization,
    apiKeyName: "commet init",
    beforeProvisioning: () =>
      writeProvisionRecord(projectRoot, { idempotencyKey }),
  });
  if (!sandbox.ok) exitWithError(sandbox.error);

  return saveSandbox(projectRoot, sandbox.value);
}

export const initCommand = new Command("init")
  .description(
    "Get a sandbox API key for this project: keep the one it has, use your CLI session, or create an organization with no account and print its claim link.",
  )
  .option("--org <slug>", "Sandbox organization to use with a CLI session")
  .option("--skills", "Also install the Commet agent skills")
  .option("--output <format>", "Output format: agent for JSON")
  .action(async (options: { org?: string; skills?: boolean }) => {
    const projectRoot = process.cwd();
    const outcome = await initializeProject(projectRoot, options.org);
    report(outcome);
    if (options.skills) await installSkills(projectRoot);
  });
