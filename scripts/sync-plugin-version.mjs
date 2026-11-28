#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * @typedef {{ ok: boolean, changed: boolean, message: string }} SyncResult
 */

/**
 * Synchronizes `.claude-plugin/plugin.json` version with `package.json`.
 *
 * @param {string} repoRoot
 * @param {{ check?: boolean }} [options]
 * @returns {SyncResult}
 */
export function syncPluginVersion(repoRoot, options = {}) {
  const check = Boolean(options.check);
  const pkgPath = path.join(repoRoot, "package.json");
  const pluginPath = path.join(repoRoot, ".claude-plugin", "plugin.json");

  if (!fs.existsSync(pkgPath)) {
    return { ok: false, changed: false, message: `Missing ${pkgPath}` };
  }
  if (!fs.existsSync(pluginPath)) {
    return { ok: false, changed: false, message: `Missing ${pluginPath}` };
  }

  const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
  const plugin = JSON.parse(fs.readFileSync(pluginPath, "utf8"));

  if (typeof pkg.version !== "string" || pkg.version.trim() === "") {
    return { ok: false, changed: false, message: "package.json is missing a valid string version" };
  }

  if (plugin.version === pkg.version) {
    return {
      ok: true,
      changed: false,
      message: `Plugin version is in sync (${pkg.version})`,
    };
  }

  if (check) {
    return {
      ok: false,
      changed: false,
      message: `Version mismatch: package.json is "${pkg.version}" but .claude-plugin/plugin.json is "${plugin.version}"`,
    };
  }

  plugin.version = pkg.version;
  fs.writeFileSync(pluginPath, JSON.stringify(plugin, null, 2) + "\n", "utf8");
  return {
    ok: true,
    changed: true,
    message: `Updated .claude-plugin/plugin.json version to "${pkg.version}"`,
  };
}

const isMain =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isMain) {
  const args = process.argv.slice(2);
  const check = args.includes("--check");
  const positional = args.filter((a) => !a.startsWith("--"));
  const repoRoot = positional[0] ? path.resolve(positional[0]) : process.cwd();

  const result = syncPluginVersion(repoRoot, { check });
  if (result.ok) {
    console.log(result.message);
    process.exit(0);
  } else {
    console.error(result.message);
    process.exit(1);
  }
}
