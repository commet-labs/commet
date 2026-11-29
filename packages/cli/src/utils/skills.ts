import { spawn } from "node:child_process";
import chalk from "chalk";

export async function installSkills(projectRoot: string): Promise<void> {
  const npx = process.platform === "win32" ? "npx.cmd" : "npx";

  return new Promise((resolve) => {
    const child = spawn(
      npx,
      ["-y", "--loglevel=error", "skills", "add", "commet-labs/skills"],
      { cwd: projectRoot, stdio: "inherit" },
    );

    child.on("close", (code: number | null) => {
      if (code !== 0) {
        console.log(chalk.dim("  You can install them manually by running:"));
        console.log(chalk.dim("  npx skills add commet-labs/skills"));
      }
      resolve();
    });
  });
}
