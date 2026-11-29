import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import {
  findEnvironmentVariable,
  frameworkEnvironmentFile,
  writeEnvironmentVariable,
} from "./environment-files";

function projectWith(files: Record<string, string>): string {
  const projectRoot = mkdtempSync(join(tmpdir(), "commet-env-"));
  for (const [name, content] of Object.entries(files)) {
    writeFileSync(join(projectRoot, name), content);
  }
  return projectRoot;
}

test("Next.js projects keep the key in .env.local and every other project in .env", () => {
  assert.equal(
    frameworkEnvironmentFile(
      projectWith({ "package.json": '{"dependencies":{"next":"16.0.0"}}' }),
    ),
    ".env.local",
  );
  assert.equal(
    frameworkEnvironmentFile(
      projectWith({ "package.json": '{"dependencies":{"hono":"4.0.0"}}' }),
    ),
    ".env",
  );
  assert.equal(frameworkEnvironmentFile(projectWith({})), ".env");
});

test("writing the key replaces an existing assignment and keeps the other variables", () => {
  const projectRoot = projectWith({
    ".env": "DATABASE_URL=postgres://local\nCOMMET_API_KEY=old\n",
  });
  writeEnvironmentVariable(projectRoot, ".env", "COMMET_API_KEY", "new");
  assert.equal(
    readFileSync(join(projectRoot, ".env"), "utf8"),
    "DATABASE_URL=postgres://local\nCOMMET_API_KEY=new\n",
  );
});

test("writing the key appends it to a file that has no assignment yet", () => {
  const projectRoot = projectWith({ ".env.local": "DATABASE_URL=x" });
  writeEnvironmentVariable(projectRoot, ".env.local", "COMMET_API_KEY", "new");
  assert.deepEqual(findEnvironmentVariable(projectRoot, "COMMET_API_KEY"), {
    value: "new",
    source: ".env.local",
  });
});
