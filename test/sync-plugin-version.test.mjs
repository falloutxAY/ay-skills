import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { syncPluginVersion } from "../scripts/sync-plugin-version.mjs";

/**
 * @param {string} pkgVersion
 * @param {string} pluginVersion
 */
function makeTempRepo(pkgVersion, pluginVersion) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ay-skills-sync-"));
  fs.mkdirSync(path.join(dir, ".claude-plugin"), { recursive: true });
  fs.writeFileSync(
    path.join(dir, "package.json"),
    JSON.stringify({ name: "ay-skills", version: pkgVersion }, null, 2) + "\n",
  );
  fs.writeFileSync(
    path.join(dir, ".claude-plugin", "plugin.json"),
    JSON.stringify(
      { name: "ay-skills", description: "Test", version: pluginVersion, skills: [] },
      null,
      2,
    ) + "\n",
  );
  return dir;
}

test("syncPluginVersion detects version drift in check mode and synchronizes plugin.json to package.json", () => {
  const repoDir = makeTempRepo("1.2.3", "0.1.0");
  try {
    const checkBefore = syncPluginVersion(repoDir, { check: true });
    assert.equal(checkBefore.ok, false);
    assert.equal(checkBefore.changed, false);
    assert.match(checkBefore.message, /0\.1\.0/);
    assert.match(checkBefore.message, /1\.2\.3/);

    const synced = syncPluginVersion(repoDir, { check: false });
    assert.equal(synced.ok, true);
    assert.equal(synced.changed, true);

    const updatedPlugin = JSON.parse(
      fs.readFileSync(path.join(repoDir, ".claude-plugin", "plugin.json"), "utf8"),
    );
    assert.equal(updatedPlugin.version, "1.2.3");

    const checkAfter = syncPluginVersion(repoDir, { check: true });
    assert.equal(checkAfter.ok, true);
    assert.equal(checkAfter.changed, false);
  } finally {
    fs.rmSync(repoDir, { recursive: true, force: true });
  }
});
