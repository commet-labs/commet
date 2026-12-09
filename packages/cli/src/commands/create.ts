import { randomUUID } from "node:crypto";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { confirm, input, select } from "@inquirer/prompts";
import chalk from "chalk";
import { Command } from "commander";
import ora from "ora";
import { extract as tarExtract } from "tar";
import { apiRequest, BASE_URL } from "../utils/api";
import { writeEnvironmentVariable } from "../utils/environment-files";
import { commetColor, promptTheme } from "../utils/prompt-theme";
import {
  organizationNameForProject,
  type ResolvedSandbox,
  resolveSandboxWithoutKey,
} from "../utils/sandbox-credentials";
import { installSkills } from "../utils/skills";
import { setupAgentRules } from "./agents";

const GITHUB_REPO = "commet-labs/commet";

const TEMPLATES = [
  {
    name: "fixed",
    dir: "fixed",
    templateId: "fixed",
    description: "Fixed subscriptions with boolean features",
  },
  {
    name: "seats",
    dir: "seats",
    templateId: "seats",
    description: "Per-seat billing for team collaboration",
  },
  {
    name: "quota",
    dir: "quota",
    templateId: "quota",
    description: "Quota allowances (projects, tasks) with per-unit overage",
  },
  {
    name: "metered",
    dir: "metered",
    templateId: "metered",
    description: "Usage-based billing with included amounts and overage",
  },
  {
    name: "webhooks",
    dir: "webhooks",
    templateId: "webhooks",
    description: "Metered plans with webhook-driven state sync",
  },
  {
    name: "credits",
    dir: "credits",
    templateId: "credits",
    description: "Credit-based consumption with packs and top-ups",
  },
  {
    name: "balance-ai",
    dir: "balance-ai",
    templateId: "balance-ai",
    description: "AI product with automatic token cost tracking and margin",
  },
  {
    name: "balance-fixed",
    dir: "balance-fixed",
    templateId: "balance-fixed",
    description: "Prepaid balance with fixed unit prices",
  },
] as const;

type TemplateName = (typeof TEMPLATES)[number]["name"];

async function downloadTemplate(
  templateDir: string,
  dest: string,
  ref: string,
) {
  const url = `https://codeload.github.com/${GITHUB_REPO}/tar.gz/${ref}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Failed to download (HTTP ${response.status})`);
  }

  const tempFile = path.join(os.tmpdir(), `commet-${Date.now()}.tar.gz`);

  try {
    const buffer = Buffer.from(await response.arrayBuffer());
    fs.writeFileSync(tempFile, buffer);

    fs.mkdirSync(dest, { recursive: true });

    await tarExtract({
      file: tempFile,
      cwd: dest,
      strip: 3,
      filter: (entryPath: string) => {
        const parts = entryPath.split("/");
        return parts[1] === "examples" && parts[2] === templateDir;
      },
    });
  } finally {
    if (fs.existsSync(tempFile)) {
      fs.unlinkSync(tempFile);
    }
  }

  const files = fs.readdirSync(dest);
  if (files.length === 0) {
    throw new Error(`Template "${templateDir}" not found in repository`);
  }
}

function updatePackageJson(dest: string, projectName: string) {
  const pkgPath = path.join(dest, "package.json");
  const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf-8"));
  pkg.name = projectName;
  pkg.version = "0.0.1";
  pkg.private = true;
  fs.writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);
}

async function fetchLatestVersion(packageName: string): Promise<string> {
  const response = await fetch(
    `https://registry.npmjs.org/${packageName}/latest`,
  );
  if (!response.ok) {
    throw new Error(
      `Failed to fetch version for ${packageName} (HTTP ${response.status})`,
    );
  }
  const data = (await response.json()) as { version: string };
  return data.version;
}

async function resolveWorkspaceDeps(dest: string): Promise<number> {
  const pkgPath = path.join(dest, "package.json");
  const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf-8"));

  const depSections = [
    "dependencies",
    "devDependencies",
    "peerDependencies",
  ] as const;

  const workspaceDeps = new Map<string, Array<(typeof depSections)[number]>>();

  for (const section of depSections) {
    const deps = pkg[section];
    if (!deps) continue;
    for (const [name, version] of Object.entries(deps)) {
      if (typeof version === "string" && version.startsWith("workspace:")) {
        const existing = workspaceDeps.get(name);
        if (existing) {
          existing.push(section);
        } else {
          workspaceDeps.set(name, [section]);
        }
      }
    }
  }

  if (workspaceDeps.size === 0) return 0;

  const resolved = new Map<string, string>();
  await Promise.all(
    Array.from(workspaceDeps.keys()).map(async (name) => {
      resolved.set(name, await fetchLatestVersion(name));
    }),
  );

  for (const [name, sections] of workspaceDeps) {
    const version = resolved.get(name);
    if (!version) {
      throw new Error(`Could not resolve version for ${name}`);
    }
    for (const section of sections) {
      pkg[section][name] = version;
    }
  }

  fs.writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);
  return workspaceDeps.size;
}

function copyEnvExample(dest: string) {
  const examplePath = path.join(dest, ".env.example");
  const envPath = path.join(dest, ".env");
  if (fs.existsSync(examplePath)) {
    fs.copyFileSync(examplePath, envPath);
  }
}

function linkProject(dest: string, orgId: string, orgName: string) {
  const commetDir = path.join(dest, ".commet");
  fs.mkdirSync(commetDir, { recursive: true });
  fs.writeFileSync(
    path.join(commetDir, "config.json"),
    JSON.stringify({ orgId, orgName, mode: "sandbox" }, null, 2),
    "utf8",
  );
}

function isInteractive(): boolean {
  return process.stdin.isTTY === true;
}

async function resolveSkills(opts: {
  skills?: boolean;
  yes?: boolean;
}): Promise<boolean> {
  if (typeof opts.skills === "boolean") return opts.skills;
  if (opts.yes) return true;
  if (!isInteractive()) return false;
  try {
    return await confirm({
      message: `Add ${commetColor("agent skills")}?`,
      default: true,
      theme: promptTheme,
    });
  } catch {
    return false;
  }
}

export const createCommand = new Command("create")
  .description("Create a new Commet app from a template")
  .argument("[name]", "Project name")
  .option(
    "-t, --template <template>",
    `Template to use (${TEMPLATES.map((t) => t.name).join(", ")})`,
  )
  .option("--org <slug>", "Organization slug or ID (skips selection)")
  .option("--skills", "Install agent skills")
  .option("--no-skills", "Skip agent skills installation")
  .option("-y, --yes", "Accept defaults for optional prompts")
  .option("--ref <ref>", "Git ref to fetch templates from", "main")
  .option("--list", "List available templates")
  .action(async (argName: string | undefined, opts) => {
    if (opts.list) {
      console.log(chalk.bold("\nAvailable templates:\n"));
      for (const t of TEMPLATES) {
        console.log(
          `  ${commetColor(t.name.padEnd(14))}${chalk.dim(t.description)}`,
        );
      }
      console.log();
      return;
    }

    // 1. Project name
    let projectName = argName;
    if (!projectName) {
      if (!isInteractive()) {
        console.log(chalk.red("\u2717 Project name is required"));
        console.log(
          chalk.dim("Pass as positional argument: commet create <name>"),
        );
        return;
      }
      try {
        projectName = await input({
          message: "Project name:",
          theme: promptTheme,
        });
      } catch {
        console.log(chalk.yellow("\n\u26A0 Cancelled"));
        return;
      }
    }

    const dest = path.resolve(projectName);
    if (fs.existsSync(dest)) {
      console.log(
        chalk.red(`\u2717 Directory "${projectName}" already exists`),
      );
      return;
    }

    // 4. Select template
    let template = TEMPLATES.find((t) => t.name === opts.template);

    if (opts.template && !template) {
      console.log(chalk.red(`\u2717 Unknown template "${opts.template}"`));
      console.log(
        chalk.dim("Run `commet create --list` to see available templates"),
      );
      return;
    }

    if (!template) {
      if (!isInteractive()) {
        console.log(chalk.red("\u2717 Template is required"));
        console.log(
          chalk.dim(
            `Pass --template=<name>. Available: ${TEMPLATES.map((t) => t.name).join(", ")}`,
          ),
        );
        return;
      }
      try {
        const selected = await select<TemplateName>({
          message: "Billing model:",
          choices: TEMPLATES.map((t) => ({
            name: `${t.name.padEnd(14)} ${chalk.dim(t.description)}`,
            value: t.name,
          })),
          theme: promptTheme,
        });
        template = TEMPLATES.find((t) => t.name === selected)!;
      } catch {
        console.log(chalk.yellow("\n\u26A0 Cancelled"));
        return;
      }
    }

    // 5. Agent skills
    const shouldInstallSkills = await resolveSkills(opts);

    // 6. Credentials: a key in the environment, the CLI session, or a new organization
    const environmentApiKey = process.env.COMMET_API_KEY?.trim();
    let sandbox: ResolvedSandbox | null = null;
    if (!environmentApiKey) {
      const credentialsSpinner = ora("Preparing a sandbox...").start();
      const resolved = await resolveSandboxWithoutKey({
        organizationName: organizationNameForProject(dest),
        idempotencyKey: randomUUID(),
        requestedOrganization: opts.org,
        apiKeyName: `${template.name} (CLI)`,
        beforeProvisioning: () => {},
      });
      if (!resolved.ok) {
        credentialsSpinner.fail(resolved.error.message);
        return;
      }
      credentialsSpinner.succeed(
        `Using ${resolved.value.organization.name} · sandbox`,
      );
      sandbox = resolved.value;
    }
    const sandboxApiKey = sandbox?.apiKey ?? environmentApiKey!;

    // 7. Download template
    const downloadSpinner = ora("Downloading template...").start();

    try {
      await downloadTemplate(template.dir, dest, opts.ref);
      downloadSpinner.succeed("Template downloaded");
    } catch (error) {
      downloadSpinner.fail("Failed to download template");
      if (error instanceof Error) {
        console.error(chalk.red(error.message));
      }
      if (fs.existsSync(dest)) {
        fs.rmSync(dest, { recursive: true, force: true });
      }
      return;
    }

    updatePackageJson(dest, projectName);
    copyEnvExample(dest);

    // 8. Resolve workspace:* deps to published npm versions
    const resolveSpinner = ora("Resolving package versions...").start();
    try {
      const count = await resolveWorkspaceDeps(dest);
      if (count > 0) {
        resolveSpinner.succeed(`Resolved ${count} package versions`);
      } else {
        resolveSpinner.stop();
      }
    } catch (error) {
      resolveSpinner.fail("Failed to resolve package versions");
      if (error instanceof Error) {
        console.error(chalk.red(error.message));
      }
      if (fs.existsSync(dest)) {
        fs.rmSync(dest, { recursive: true, force: true });
      }
      return;
    }

    setupAgentRules(dest);

    // 9. Create plans in the sandbox
    const planSpinner = ora("Creating plans...").start();
    const templateResult = await apiRequest<{
      plansCreated: number;
      featuresCreated: number;
    }>(
      `${BASE_URL}/api/cli/templates`,
      {
        method: "POST",
        body: JSON.stringify({ templateId: template.templateId }),
      },
      { apiKey: sandboxApiKey },
    );

    if (templateResult.error || !templateResult.data) {
      planSpinner.fail("Failed to create plans");
      console.log(chalk.dim(templateResult.error?.message));
    } else {
      planSpinner.succeed(
        `Created ${templateResult.data.plansCreated} plans and ${templateResult.data.featuresCreated} features`,
      );
    }

    // 10. Save the key and link the project
    writeEnvironmentVariable(dest, ".env", "COMMET_API_KEY", sandboxApiKey);
    if (sandbox) {
      linkProject(dest, sandbox.organization.id, sandbox.organization.name);
    }

    // 11. Install skills
    if (shouldInstallSkills) {
      await installSkills(dest);
    }

    // 12. Done
    console.log(chalk.green(`\n\u2713 Created ${projectName}`));
    console.log(chalk.dim(`  Template: ${template.name}`));
    if (sandbox) {
      console.log(
        chalk.dim(`  Organization: ${sandbox.organization.name} · sandbox`),
      );
    }
    if (sandbox?.kind === "provisioned") {
      console.log(
        `\n  Open this link to make the organization yours (expires ${sandbox.claim.expiresAt}):`,
      );
      console.log(`  ${sandbox.claim.url}`);
    }
    console.log();
    console.log(`  ${commetColor("cd")} ${projectName}`);
    console.log(`  ${commetColor("npm install")}`);
    console.log(`  ${commetColor("npm run dev")}`);
    console.log();
  });
