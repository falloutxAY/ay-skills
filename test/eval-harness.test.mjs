import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  loadEvalScenarios,
  gradeTranscript,
  validateEvalSuite,
} from "../scripts/lib/eval-harness.mjs";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("loads and validates all 6 v1 golden scenarios in evals/scenarios", () => {
  const result = validateEvalSuite(REPO_ROOT);
  assert.equal(result.ok, true, `Unexpected eval errors: ${JSON.stringify(result.errors)}`);
  assert.equal(result.scenarios.length, 6);
  for (const s of result.scenarios) {
    assert.ok(s.assertions.length >= 3 && s.assertions.length <= 6);
  }
});

test("filters scenarios by affected skill name", () => {
  const scenarios = loadEvalScenarios(REPO_ROOT, { skill: "ay-pm-doc-sync" });
  assert.equal(scenarios.length, 1);
  assert.equal(scenarios[0].id, "05-post-testing-decision-change-doc-sync");
});

test("auto-discovers newly added /retro regression fixtures without harness changes", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ay-skills-eval-"));
  try {
    fs.mkdirSync(path.join(dir, "skills", "pm", "ay-pm-craft"), { recursive: true });
    fs.writeFileSync(
      path.join(dir, "skills", "pm", "ay-pm-craft", "SKILL.md"),
      "---\nname: ay-pm-craft\ndescription: Craft.\n---\n",
    );
    fs.mkdirSync(path.join(dir, "evals", "scenarios"), { recursive: true });
    fs.writeFileSync(
      path.join(dir, "evals", "scenarios", "07-retro-regression.md"),
      [
        "---",
        "id: 07-retro-regression",
        "title: Retro Regression Fixture",
        "skills:",
        "  - ay-pm-craft",
        "assertions:",
        "  - id: a1",
        "    description: Declares Epistemic Status.",
        "    must_match:",
        "      - 'Epistemic Status'",
        "  - id: a2",
        "    description: States Weakest Assumption.",
        "    must_match:",
        "      - 'Weakest Assumption'",
        "  - id: a3",
        "    description: Avoids vanity phrasing.",
        "    must_not_match:",
        "      - 'proven beyond doubt'",
        "---",
        "",
        "## Setup / Context",
        "Synthetic test.",
        "",
        "## Prompt",
        "Draft an Opportunity.",
        "",
      ].join("\n"),
    );

    const validation = validateEvalSuite(dir);
    assert.equal(validation.ok, true, JSON.stringify(validation.errors));
    assert.equal(validation.scenarios.length, 1);

    const passGrade = gradeTranscript(
      validation.scenarios[0],
      "Epistemic Status: Hypothesis\nWeakest Assumption: Small cohort.",
    );
    assert.equal(passGrade.ok, true);
    assert.equal(passGrade.passed, 3);
    assert.equal(passGrade.total, 3);

    const failGrade = gradeTranscript(
      validation.scenarios[0],
      "Epistemic Status: Evidence-Backed (proven beyond doubt)",
    );
    assert.equal(failGrade.ok, false);
    assert.equal(failGrade.passed, 1);
    assert.equal(failGrade.total, 3);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("rejects fixtures with fewer than 3 assertions or unknown skills", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ay-skills-eval-bad-"));
  try {
    fs.mkdirSync(path.join(dir, "skills", "pm", "ay-pm-craft"), { recursive: true });
    fs.writeFileSync(
      path.join(dir, "skills", "pm", "ay-pm-craft", "SKILL.md"),
      "---\nname: ay-pm-craft\ndescription: Craft.\n---\n",
    );
    fs.mkdirSync(path.join(dir, "evals", "scenarios"), { recursive: true });
    fs.writeFileSync(
      path.join(dir, "evals", "scenarios", "bad.md"),
      [
        "---",
        "id: bad-scenario",
        "title: Bad Scenario",
        "skills:",
        "  - nonexistent-skill",
        "assertions:",
        "  - id: only-one",
        "    description: Too few assertions.",
        "    must_match:",
        "      - 'foo'",
        "---",
        "",
        "## Prompt",
        "Test.",
        "",
      ].join("\n"),
    );

    const validation = validateEvalSuite(dir);
    assert.equal(validation.ok, false);
    assert.ok(validation.errors.some((e) => /nonexistent-skill/.test(e)));
    assert.ok(validation.errors.some((e) => /3.*6/.test(e)));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
