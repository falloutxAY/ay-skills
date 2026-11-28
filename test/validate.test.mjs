import { execFileSync } from "node:child_process";
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateRepository } from "../scripts/lib/validate-repo.mjs";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/**
 * Creates a minimal valid cross-harness plugin repo in a temp directory.
 * @template T
 * @param {((dir: string) => void) | undefined} mutate
 * @param {(dir: string) => T} fn
 * @returns {T}
 */
function withTempRepo(mutate, fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ay-skills-validate-"));
  try {
    fs.mkdirSync(path.join(dir, ".claude-plugin"), { recursive: true });
    fs.mkdirSync(path.join(dir, "skills", "pm", "pm-craft", "agents"), { recursive: true });
    fs.mkdirSync(path.join(dir, "skills", "pm", "pm-signals", "agents"), { recursive: true });
    fs.mkdirSync(path.join(dir, "docs"), { recursive: true });

    fs.writeFileSync(
      path.join(dir, "package.json"),
      JSON.stringify({ name: "ay-skills", version: "0.1.0" }, null, 2) + "\n",
    );
    fs.writeFileSync(
      path.join(dir, ".claude-plugin", "plugin.json"),
      JSON.stringify(
        {
          name: "ay-skills",
          description: "PM skills suite",
          version: "0.1.0",
          skills: ["./skills/pm/pm-craft", "./skills/pm/pm-signals"],
        },
        null,
        2,
      ) + "\n",
    );
    fs.writeFileSync(
      path.join(dir, ".claude-plugin", "marketplace.json"),
      JSON.stringify(
        {
          name: "ay-skills",
          owner: { name: "falloutxAY" },
          plugins: [{ name: "ay-skills", source: "./", description: "PM skills suite" }],
        },
        null,
        2,
      ) + "\n",
    );

    // Model-invoked skill
    fs.writeFileSync(
      path.join(dir, "skills", "pm", "pm-craft", "SKILL.md"),
      [
        "---",
        "name: pm-craft",
        "description: Cross-cutting PM discipline.",
        "---",
        "",
        "# PM Craft",
        "",
        "See [reference](REFERENCE.md) and [external](https://example.com).",
        "",
      ].join("\n"),
    );
    fs.writeFileSync(
      path.join(dir, "skills", "pm", "pm-craft", "REFERENCE.md"),
      "# Reference\n",
    );
    fs.writeFileSync(
      path.join(dir, "skills", "pm", "pm-craft", "agents", "openai.yaml"),
      [
        "interface:",
        "  display_name: PM Craft",
        "  short_description: Cross-cutting PM discipline.",
        "",
      ].join("\n"),
    );

    // User-invoked skill
    fs.writeFileSync(
      path.join(dir, "skills", "pm", "pm-signals", "SKILL.md"),
      [
        "---",
        "name: pm-signals",
        "description: Normalize and weight product signals.",
        "disable-model-invocation: true",
        "---",
        "",
        "# PM Signals",
        "",
      ].join("\n"),
    );
    fs.writeFileSync(
      path.join(dir, "skills", "pm", "pm-signals", "agents", "openai.yaml"),
      [
        "interface:",
        "  display_name: PM Signals",
        "  short_description: Normalize and weight product signals.",
        "policy:",
        "  allow_implicit_invocation: false",
        "",
      ].join("\n"),
    );

    fs.writeFileSync(path.join(dir, "docs", "guide.md"), "# Guide\n");
    fs.writeFileSync(
      path.join(dir, "README.md"),
      "# Repo\n\nRead [the guide](docs/guide.md).\n",
    );

    if (mutate) mutate(dir);
    return fn(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test("passes for a valid synthetic cross-harness plugin repository", () => {
  withTempRepo(undefined, (dir) => {
    const result = validateRepository(dir);
    assert.equal(result.ok, true, `Unexpected errors: ${JSON.stringify(result.errors)}`);
    assert.deepEqual(result.errors, []);
  });
});

test("passes for the real ay-skills repository", () => {
  const result = validateRepository(REPO_ROOT);
  assert.equal(result.ok, true, `Unexpected errors: ${JSON.stringify(result.errors)}`);
  assert.deepEqual(result.errors, []);
});

test("rejects malformed YAML frontmatter and missing required fields", () => {
  withTempRepo(
    (dir) => {
      fs.writeFileSync(
        path.join(dir, "skills", "pm", "pm-craft", "SKILL.md"),
        "---\nname: pm-craft\ndescription: broken: unquoted: colon\n---\n# Body\n",
      );
    },
    (dir) => {
      const result = validateRepository(dir);
      assert.equal(result.ok, false);
      assert.ok(result.errors.some((e) => e.check === "frontmatter" && e.file.includes("pm-craft")));
    },
  );

  withTempRepo(
    (dir) => {
      fs.writeFileSync(
        path.join(dir, "skills", "pm", "pm-craft", "SKILL.md"),
        "---\nname: pm-craft\n---\n# Missing description\n",
      );
    },
    (dir) => {
      const result = validateRepository(dir);
      assert.equal(result.ok, false);
      assert.ok(
        result.errors.some(
          (e) => e.check === "frontmatter" && /description/i.test(e.message),
        ),
      );
    },
  );

  withTempRepo(
    (dir) => {
      fs.writeFileSync(
        path.join(dir, "skills", "pm", "pm-craft", "SKILL.md"),
        "---\nname: wrong-name\ndescription: Valid desc.\n---\n# Name mismatch\n",
      );
    },
    (dir) => {
      const result = validateRepository(dir);
      assert.equal(result.ok, false);
      assert.ok(
        result.errors.some((e) => e.check === "frontmatter" && /wrong-name/.test(e.message)),
      );
    },
  );
});

test("rejects mismatched invocation flags between SKILL.md and agents/openai.yaml", () => {
  // User-invoked SKILL.md missing allow_implicit_invocation: false
  withTempRepo(
    (dir) => {
      fs.writeFileSync(
        path.join(dir, "skills", "pm", "pm-signals", "agents", "openai.yaml"),
        "interface:\n  display_name: PM Signals\n  short_description: Signals.\n",
      );
    },
    (dir) => {
      const result = validateRepository(dir);
      assert.equal(result.ok, false);
      assert.ok(
        result.errors.some(
          (e) => e.check === "invocation-parity" && e.file.includes("pm-signals"),
        ),
      );
    },
  );

  // Model-invoked SKILL.md with allow_implicit_invocation: false
  withTempRepo(
    (dir) => {
      fs.writeFileSync(
        path.join(dir, "skills", "pm", "pm-craft", "agents", "openai.yaml"),
        [
          "interface:",
          "  display_name: PM Craft",
          "  short_description: Craft.",
          "policy:",
          "  allow_implicit_invocation: false",
          "",
        ].join("\n"),
      );
    },
    (dir) => {
      const result = validateRepository(dir);
      assert.equal(result.ok, false);
      assert.ok(
        result.errors.some(
          (e) => e.check === "invocation-parity" && e.file.includes("pm-craft"),
        ),
      );
    },
  );

  // Missing agents/openai.yaml
  withTempRepo(
    (dir) => {
      fs.rmSync(path.join(dir, "skills", "pm", "pm-craft", "agents", "openai.yaml"));
    },
    (dir) => {
      const result = validateRepository(dir);
      assert.equal(result.ok, false);
      assert.ok(
        result.errors.some(
          (e) => e.check === "invocation-parity" && /openai\.yaml/i.test(e.message),
        ),
      );
    },
  );
});

test("rejects manifest drift, version mismatch, and invalid skill registrations", () => {
  // Version mismatch between package.json and plugin.json
  withTempRepo(
    (dir) => {
      fs.writeFileSync(
        path.join(dir, "package.json"),
        JSON.stringify({ name: "ay-skills", version: "0.2.0" }, null, 2) + "\n",
      );
    },
    (dir) => {
      const result = validateRepository(dir);
      assert.equal(result.ok, false);
      assert.ok(
        result.errors.some((e) => e.check === "manifests" && /version/i.test(e.message)),
      );
    },
  );

  // Unregistered promoted skill
  withTempRepo(
    (dir) => {
      fs.writeFileSync(
        path.join(dir, ".claude-plugin", "plugin.json"),
        JSON.stringify(
          {
            name: "ay-skills",
            description: "PM skills suite",
            version: "0.1.0",
            skills: ["./skills/pm/pm-craft"],
          },
          null,
          2,
        ) + "\n",
      );
    },
    (dir) => {
      const result = validateRepository(dir);
      assert.equal(result.ok, false);
      assert.ok(
        result.errors.some((e) => e.check === "manifests" && /pm-signals/.test(e.message)),
      );
    },
  );

  // Non-existent skill path registered in plugin.json
  withTempRepo(
    (dir) => {
      fs.writeFileSync(
        path.join(dir, ".claude-plugin", "plugin.json"),
        JSON.stringify(
          {
            name: "ay-skills",
            description: "PM skills suite",
            version: "0.1.0",
            skills: ["./skills/pm/pm-craft", "./skills/pm/pm-signals", "./skills/pm/ghost"],
          },
          null,
          2,
        ) + "\n",
      );
    },
    (dir) => {
      const result = validateRepository(dir);
      assert.equal(result.ok, false);
      assert.ok(result.errors.some((e) => e.check === "manifests" && /ghost/.test(e.message)));
    },
  );

  // Non-promoted bucket (in-progress) registered in plugin.json is rejected
  withTempRepo(
    (dir) => {
      fs.mkdirSync(path.join(dir, "skills", "in-progress", "beta-skill", "agents"), {
        recursive: true,
      });
      fs.writeFileSync(
        path.join(dir, "skills", "in-progress", "beta-skill", "SKILL.md"),
        "---\nname: beta-skill\ndescription: Beta.\n---\n# Beta\n",
      );
      fs.writeFileSync(
        path.join(dir, "skills", "in-progress", "beta-skill", "agents", "openai.yaml"),
        "interface:\n  display_name: Beta\n  short_description: Beta.\n",
      );
      fs.writeFileSync(
        path.join(dir, ".claude-plugin", "plugin.json"),
        JSON.stringify(
          {
            name: "ay-skills",
            description: "PM skills suite",
            version: "0.1.0",
            skills: [
              "./skills/pm/pm-craft",
              "./skills/pm/pm-signals",
              "./skills/in-progress/beta-skill",
            ],
          },
          null,
          2,
        ) + "\n",
      );
    },
    (dir) => {
      const result = validateRepository(dir);
      assert.equal(result.ok, false);
      assert.ok(
        result.errors.some(
          (e) => e.check === "manifests" && /in-progress/i.test(e.message),
        ),
      );
    },
  );

  // Marketplace manifest mismatch
  withTempRepo(
    (dir) => {
      fs.writeFileSync(
        path.join(dir, ".claude-plugin", "marketplace.json"),
        JSON.stringify(
          {
            name: "ay-skills",
            owner: { name: "falloutxAY" },
            plugins: [{ name: "wrong-plugin", source: "./" }],
          },
          null,
          2,
        ) + "\n",
      );
    },
    (dir) => {
      const result = validateRepository(dir);
      assert.equal(result.ok, false);
      assert.ok(
        result.errors.some(
          (e) => e.check === "manifests" && /marketplace\.json/.test(e.file),
        ),
      );
    },
  );
});

test("rejects broken local links and forbidden cross-skill ../ relative links", () => {
  // Broken local link in README.md
  withTempRepo(
    (dir) => {
      fs.writeFileSync(
        path.join(dir, "README.md"),
        "# Repo\n\nBroken [link](docs/does-not-exist.md).\n",
      );
    },
    (dir) => {
      const result = validateRepository(dir);
      assert.equal(result.ok, false);
      assert.ok(
        result.errors.some(
          (e) => e.check === "links" && e.file === "README.md" && /does-not-exist\.md/.test(e.message),
        ),
      );
    },
  );

  // Forbidden cross-skill ../ link even when target exists
  withTempRepo(
    (dir) => {
      fs.writeFileSync(
        path.join(dir, "skills", "pm", "pm-signals", "SKILL.md"),
        [
          "---",
          "name: pm-signals",
          "description: Normalize and weight product signals.",
          "disable-model-invocation: true",
          "---",
          "",
          "# PM Signals",
          "",
          "See [craft](../pm-craft/SKILL.md).",
          "",
        ].join("\n"),
      );
    },
    (dir) => {
      const result = validateRepository(dir);
      assert.equal(result.ok, false);
      assert.ok(
        result.errors.some(
          (e) =>
            e.check === "links" &&
            e.file.includes("pm-signals") &&
            /\.\.\//.test(e.message),
        ),
      );
    },
  );

  // Intra-skill ../ link from a subdirectory staying within the same skill is allowed
  withTempRepo(
    (dir) => {
      fs.mkdirSync(path.join(dir, "skills", "pm", "pm-craft", "references"), { recursive: true });
      fs.writeFileSync(
        path.join(dir, "skills", "pm", "pm-craft", "references", "notes.md"),
        "# Notes\n\nBack to [skill](../SKILL.md).\n",
      );
    },
    (dir) => {
      const result = validateRepository(dir);
      assert.equal(result.ok, true, `Unexpected errors: ${JSON.stringify(result.errors)}`);
    },
  );

  // Links inside fenced code blocks are ignored
  withTempRepo(
    (dir) => {
      fs.writeFileSync(
        path.join(dir, "skills", "pm", "pm-craft", "SKILL.md"),
        [
          "---",
          "name: pm-craft",
          "description: Cross-cutting PM discipline.",
          "---",
          "",
          "# PM Craft",
          "",
          "```markdown",
          "[example](../other-skill/SKILL.md)",
          "[missing](no-such-file.md)",
          "```",
          "",
        ].join("\n"),
      );
    },
    (dir) => {
      const result = validateRepository(dir);
      assert.equal(result.ok, true, `Unexpected errors: ${JSON.stringify(result.errors)}`);
    },
  );
});

test("rejects proprietary URLs, corporate emails, confidentiality stamps, and secrets", () => {
  // Proprietary SharePoint URL
  withTempRepo(
    (dir) => {
      const url = ["https://acme", "sharepoint.com/sites/roadmap"].join(".");
      fs.writeFileSync(path.join(dir, "docs", "guide.md"), `# Guide\n\nSee ${url}\n`);
    },
    (dir) => {
      const result = validateRepository(dir);
      assert.equal(result.ok, false);
      assert.ok(result.errors.some((e) => e.check === "privacy" && e.file === "docs/guide.md"));
    },
  );

  // Internal Azure DevOps repo URL
  withTempRepo(
    (dir) => {
      const url = ["https://dev", "azure.com/internal-org/secret-proj"].join(".");
      fs.writeFileSync(path.join(dir, "docs", "guide.md"), `# Guide\n\nRepo: ${url}\n`);
    },
    (dir) => {
      const result = validateRepository(dir);
      assert.equal(result.ok, false);
      assert.ok(result.errors.some((e) => e.check === "privacy" && e.file === "docs/guide.md"));
    },
  );

  // Secret token
  withTempRepo(
    (dir) => {
      const token = "ghp_" + "A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6Q7r8";
      fs.writeFileSync(path.join(dir, "docs", "guide.md"), `# Guide\n\nToken: ${token}\n`);
    },
    (dir) => {
      const result = validateRepository(dir);
      assert.equal(result.ok, false);
      assert.ok(result.errors.some((e) => e.check === "privacy" && e.file === "docs/guide.md"));
    },
  );

  // Confidentiality stamp
  withTempRepo(
    (dir) => {
      const stamp = ["INTERNAL", "USE", "ONLY"].join(" ");
      fs.writeFileSync(path.join(dir, "docs", "guide.md"), `# Guide\n\n${stamp}\n`);
    },
    (dir) => {
      const result = validateRepository(dir);
      assert.equal(result.ok, false);
      assert.ok(result.errors.some((e) => e.check === "privacy" && e.file === "docs/guide.md"));
    },
  );
});

test("CLI entry point exits 0 on valid repo and 1 on invalid repo", () => {
  const cliPath = path.join(REPO_ROOT, "scripts", "validate.mjs");

  const okOut = execFileSync(process.execPath, [cliPath, REPO_ROOT], { encoding: "utf8" });
  assert.match(okOut, /passed/i);

  withTempRepo(
    (dir) => {
      fs.writeFileSync(
        path.join(dir, "package.json"),
        JSON.stringify({ name: "ay-skills", version: "9.9.9" }, null, 2) + "\n",
      );
    },
    (dir) => {
      assert.throws(
        () => execFileSync(process.execPath, [cliPath, dir], { encoding: "utf8", stdio: "pipe" }),
        (err) => {
          const e = /** @type {{ status?: number, stderr?: string }} */ (err);
          return e.status === 1 && /Version mismatch/i.test(String(e.stderr));
        },
      );
    },
  );
});
