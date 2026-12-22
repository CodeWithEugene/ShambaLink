#!/usr/bin/env node
// Runs every quality gate in AGENTS.md, in order, and stops at the first failure:
// the frozen root, format, lint, types, tests, coverage, both builds, the router, the
// docs' local links, a secret scan and, with --e2e, the browser tests.
//
//   pnpm run gates          # everything but the browser tests
//   pnpm run gates -- --e2e # everything

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const CLIENT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = resolve(CLIENT, "..");
const ROUTER = join(ROOT, "server/router-proxy");
const withE2e = process.argv.includes("--e2e");

/**
 * @param {string} name The gate.
 * @param {string} command The command.
 * @param {string[]} args Its arguments.
 * @param {string} cwd Where to run it.
 */
function run(name, command, args, cwd = CLIENT) {
  process.stdout.write(`\n== ${name}\n`);
  const result = spawnSync(command, args, { cwd, stdio: "inherit" });
  if (result.status !== 0) {
    console.error(`\nGate failed: ${name}`);
    process.exit(1);
  }
}

/**
 * @param {string} name The gate.
 * @param {() => string[]} check Returns problems.
 */
function gate(name, check) {
  process.stdout.write(`\n== ${name}\n`);
  const problems = check();
  if (problems.length) {
    console.error(problems.join("\n"));
    console.error(`\nGate failed: ${name}`);
    process.exit(1);
  }
  console.log("OK");
}

gate("frozen root", () => {
  const tracked = spawnSync("git", ["ls-files"], { cwd: ROOT, encoding: "utf8" })
    .stdout.split("\n")
    .filter(Boolean)
    .map((file) => file.split("/")[0]);
  const entries = [...new Set(tracked)].sort();
  const allowed = [".gitignore", "AGENTS.md", "LICENSE", "README.md", "client", "docs", "server"];
  return JSON.stringify(entries) === JSON.stringify(allowed)
    ? []
    : [`The tracked root is ${entries.join(", ")}, not ${allowed.join(", ")}.`];
});

gate("local links in Markdown", () => {
  const problems = [];
  const files = spawnSync("git", ["ls-files", "*.md"], { cwd: ROOT, encoding: "utf8" })
    .stdout.split("\n")
    .filter((file) => file && !file.startsWith("docs/reference/"));
  for (const file of files) {
    const text = readFileSync(join(ROOT, file), "utf8");
    for (const match of text.matchAll(/\]\(([^)\s]+)\)/g)) {
      const target = /** @type {string} */ (match[1]).split("#")[0];
      if (!target || /^(https?:|mailto:|tel:)/.test(target)) {
        continue;
      }
      if (!existsSync(resolve(ROOT, dirname(file), decodeURIComponent(target)))) {
        problems.push(`${file}: missing ${target}`);
      }
    }
  }
  return problems;
});

run("format", "pnpm", ["exec", "prettier", "--check", "."]);
run("lint", "pnpm", ["exec", "eslint", ".", "--max-warnings", "0"]);
run("types", "pnpm", ["exec", "tsc", "--noEmit", "-p", "tsconfig.json"]);
run("tests", "pnpm", ["run", "test"]);
run("coverage", "pnpm", ["run", "test:coverage"]);
run("build, production", "node", ["scripts/build.mjs", "--env", "production", "--quiet"]);
run("build, local", "node", ["scripts/build.mjs", "--env", "local", "--quiet"]);
run("router tests", "pnpm", ["test"], ROUTER);
run("router types", "pnpm", ["exec", "tsc", "--noEmit", "-p", "tsconfig.json"], ROUTER);

gate("secret scan of the published sites", () => {
  const problems = [];
  const scan = spawnSync("gitleaks", ["version"], { encoding: "utf8" });
  if (scan.status === 0) {
    const result = spawnSync(
      "gitleaks",
      ["detect", "--no-banner", "--source", ROOT, "--redact", "--config", join(CLIENT, "gitleaks.toml")],
      { encoding: "utf8" },
    );
    if (result.status !== 0) {
      problems.push(`gitleaks found something:\n${result.stdout}${result.stderr}`);
    }
  } else {
    console.log("gitleaks is not installed, so only the build's own secret scan ran.");
  }
  for (const site of readdirSync(join(CLIENT, "dist/production"))) {
    if (!existsSync(join(CLIENT, "dist/production", site, "agent-manifest.json"))) {
      problems.push(`${site} has no agent-manifest.json`);
    }
  }
  return problems;
});

if (withE2e) {
  run("browser tests", "pnpm", ["exec", "playwright", "test"]);
}
console.log("\nAll gates passed.");
