import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

interface EnvironmentVariable {
  value: string;
  source: string;
}

function environmentFilesByPriority(): string[] {
  const nodeEnvironment = process.env.NODE_ENV?.trim() || "development";
  return [
    `.env.${nodeEnvironment}.local`,
    ...(nodeEnvironment === "test" ? [] : [".env.local"]),
    `.env.${nodeEnvironment}`,
    ".env",
  ];
}

export function findEnvironmentVariable(
  projectRoot: string,
  variableName: string,
): EnvironmentVariable | undefined {
  const processValue = process.env[variableName]?.trim();
  if (processValue) {
    return { value: processValue, source: "process environment" };
  }

  for (const environmentFile of environmentFilesByPriority()) {
    const envPath = join(projectRoot, environmentFile);
    if (!existsSync(envPath)) continue;
    const value = readEnvironmentVariable(
      readFileSync(envPath, "utf8"),
      variableName,
    )?.trim();
    if (value) return { value, source: environmentFile };
  }
  return undefined;
}

function readEnvironmentVariable(
  content: string,
  variableName: string,
): string | undefined {
  for (const line of content.split(/\r?\n/)) {
    const match = line.match(
      /^\s*(?:export\s+)?([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$/,
    );
    if (match?.[1] !== variableName) continue;
    const rawValue = match[2]?.trim();
    if (!rawValue) return undefined;
    if (
      (rawValue.startsWith('"') && rawValue.endsWith('"')) ||
      (rawValue.startsWith("'") && rawValue.endsWith("'"))
    ) {
      return rawValue.slice(1, -1);
    }
    return rawValue.replace(/\s+#.*$/, "").trim();
  }
  return undefined;
}

export function frameworkEnvironmentFile(projectRoot: string): string {
  const packageJsonPath = join(projectRoot, "package.json");
  if (!existsSync(packageJsonPath)) return ".env";
  const manifest = JSON.parse(readFileSync(packageJsonPath, "utf8")) as {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };
  const usesNext =
    manifest.dependencies?.next !== undefined ||
    manifest.devDependencies?.next !== undefined;
  return usesNext ? ".env.local" : ".env";
}

export function writeEnvironmentVariable(
  projectRoot: string,
  environmentFile: string,
  variableName: string,
  value: string,
): void {
  const envPath = join(projectRoot, environmentFile);
  const content = existsSync(envPath) ? readFileSync(envPath, "utf8") : "";
  const assignment = `${variableName}=${value}`;
  const linePattern = new RegExp(
    `^\\s*(?:export\\s+)?${variableName}\\s*=.*$`,
    "m",
  );
  const updated = linePattern.test(content)
    ? content.replace(linePattern, assignment)
    : `${content}${content && !content.endsWith("\n") ? "\n" : ""}${assignment}\n`;
  writeFileSync(envPath, updated, "utf8");
}
