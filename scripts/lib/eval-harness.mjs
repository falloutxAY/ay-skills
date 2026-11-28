import fs from "node:fs";
import path from "node:path";
import { parseDocument } from "yaml";

/**
 * @typedef {{ id: string, description: string, must_match?: string[], must_not_match?: string[] }} EvalAssertion
 * @typedef {{ id: string, title: string, skills: string[], assertions: EvalAssertion[], file: string, body: string }} EvalScenario
 * @typedef {{ assertionId: string, description: string, passed: boolean, reason: string }} AssertionOutcome
 * @typedef {{ scenarioId: string, ok: boolean, passed: number, total: number, outcomes: AssertionOutcome[] }} GradeResult
 */

/**
 * Discovers known skill names under `skills/<bucket>/<skill-name>/SKILL.md`.
 *
 * @param {string} repoRoot
 * @returns {Set<string>}
 */
function discoverSkillNames(repoRoot) {
  const skillsRoot = path.join(repoRoot, "skills");
  /** @type {Set<string>} */
  const names = new Set();
  if (!fs.existsSync(skillsRoot)) return names;

  for (const bucket of fs.readdirSync(skillsRoot, { withFileTypes: true })) {
    if (!bucket.isDirectory()) continue;
    const bucketPath = path.join(skillsRoot, bucket.name);
    for (const skill of fs.readdirSync(bucketPath, { withFileTypes: true })) {
      if (!skill.isDirectory()) continue;
      if (fs.existsSync(path.join(bucketPath, skill.name, "SKILL.md"))) {
        names.add(skill.name);
      }
    }
  }
  return names;
}

/**
 * Validates and loads all Tier 2 behavioral eval scenarios under `evals/scenarios/*.md`.
 *
 * @param {string} repoRoot
 * @returns {{ ok: boolean, errors: string[], scenarios: EvalScenario[] }}
 */
export function validateEvalSuite(repoRoot) {
  const scenariosDir = path.join(repoRoot, "evals", "scenarios");
  /** @type {string[]} */
  const errors = [];
  /** @type {EvalScenario[]} */
  const scenarios = [];

  if (!fs.existsSync(scenariosDir)) {
    return { ok: false, errors: ["Missing evals/scenarios directory"], scenarios };
  }

  const knownSkills = discoverSkillNames(repoRoot);
  const seenIds = new Set();
  const files = fs
    .readdirSync(scenariosDir, { withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith(".md"))
    .map((e) => e.name)
    .sort((a, b) => a.localeCompare(b));

  if (files.length === 0) {
    return { ok: false, errors: ["No scenario fixtures found in evals/scenarios/"], scenarios };
  }

  for (const fileName of files) {
    const absPath = path.join(scenariosDir, fileName);
    const relPath = `evals/scenarios/${fileName}`;
    const content = fs.readFileSync(absPath, "utf8");
    const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);

    if (!match) {
      errors.push(`${relPath}: Missing YAML frontmatter block`);
      continue;
    }

    const doc = parseDocument(match[1], { strict: true, uniqueKeys: true });
    if (doc.errors.length > 0) {
      for (const err of doc.errors) {
        errors.push(`${relPath}: Invalid YAML frontmatter: ${err.message}`);
      }
      continue;
    }

    const data = doc.toJS();
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      errors.push(`${relPath}: YAML frontmatter must be a mapping object`);
      continue;
    }

    const rec = /** @type {Record<string, unknown>} */ (data);
    const id = typeof rec.id === "string" ? rec.id.trim() : "";
    const title = typeof rec.title === "string" ? rec.title.trim() : "";

    if (!id) {
      errors.push(`${relPath}: Missing non-empty string 'id'`);
    } else if (seenIds.has(id)) {
      errors.push(`${relPath}: Duplicate scenario id "${id}"`);
    } else {
      seenIds.add(id);
    }

    if (!title) {
      errors.push(`${relPath}: Missing non-empty string 'title'`);
    }

    if (!Array.isArray(rec.skills) || rec.skills.length === 0) {
      errors.push(`${relPath}: 'skills' must be a non-empty array of skill names`);
    } else {
      for (const s of rec.skills) {
        if (typeof s !== "string" || !knownSkills.has(s)) {
          errors.push(`${relPath}: Unknown skill "${String(s)}" in 'skills'`);
        }
      }
    }

    /** @type {EvalAssertion[]} */
    const assertions = [];
    if (!Array.isArray(rec.assertions) || rec.assertions.length < 3 || rec.assertions.length > 6) {
      errors.push(`${relPath}: 'assertions' must contain between 3 and 6 binary assertions`);
    } else {
      const seenAssertionIds = new Set();
      for (const rawA of rec.assertions) {
        if (!rawA || typeof rawA !== "object" || Array.isArray(rawA)) {
          errors.push(`${relPath}: Each assertion must be an object`);
          continue;
        }
        const a = /** @type {Record<string, unknown>} */ (rawA);
        const aId = typeof a.id === "string" ? a.id.trim() : "";
        const desc = typeof a.description === "string" ? a.description.trim() : "";
        if (!aId || !desc) {
          errors.push(`${relPath}: Every assertion requires non-empty string 'id' and 'description'`);
          continue;
        }
        if (seenAssertionIds.has(aId)) {
          errors.push(`${relPath}: Duplicate assertion id "${aId}"`);
          continue;
        }
        seenAssertionIds.add(aId);

        /** @type {string[] | undefined} */
        let mustMatch;
        if (a.must_match !== undefined) {
          if (!Array.isArray(a.must_match) || !a.must_match.every((x) => typeof x === "string")) {
            errors.push(`${relPath} (${aId}): 'must_match' must be an array of strings`);
          } else {
            mustMatch = a.must_match;
          }
        }

        /** @type {string[] | undefined} */
        let mustNotMatch;
        if (a.must_not_match !== undefined) {
          if (
            !Array.isArray(a.must_not_match) ||
            !a.must_not_match.every((x) => typeof x === "string")
          ) {
            errors.push(`${relPath} (${aId}): 'must_not_match' must be an array of strings`);
          } else {
            mustNotMatch = a.must_not_match;
          }
        }

        const allPatterns = [...(mustMatch ?? []), ...(mustNotMatch ?? [])];
        if (allPatterns.length === 0) {
          errors.push(
            `${relPath} (${aId}): Assertion must define at least one 'must_match' or 'must_not_match' pattern`,
          );
        }

        for (const p of allPatterns) {
          try {
            new RegExp(p, "i");
          } catch (err) {
            errors.push(
              `${relPath} (${aId}): Invalid regex "${p}": ${err instanceof Error ? err.message : String(err)}`,
            );
          }
        }

        assertions.push({
          id: aId,
          description: desc,
          must_match: mustMatch,
          must_not_match: mustNotMatch,
        });
      }
    }

    const body = content.slice(match[0].length).trim();
    scenarios.push({
      id,
      title,
      skills: Array.isArray(rec.skills) ? rec.skills.map(String) : [],
      assertions,
      file: relPath,
      body,
    });
  }

  return { ok: errors.length === 0, errors, scenarios };
}

/**
 * Loads validated eval scenarios, optionally filtered by affected skill name.
 *
 * @param {string} repoRoot
 * @param {{ skill?: string }} [options]
 * @returns {EvalScenario[]}
 */
export function loadEvalScenarios(repoRoot, options = {}) {
  const result = validateEvalSuite(repoRoot);
  if (!result.ok) {
    throw new Error(`Invalid eval suite:\n${result.errors.join("\n")}`);
  }
  if (options.skill) {
    return result.scenarios.filter((s) => s.skills.includes(options.skill ?? ""));
  }
  return result.scenarios;
}

/**
 * Grades an agent output transcript against a scenario's binary pass/fail assertions.
 * Requires 100% pass (all assertions true) for `ok: true`.
 *
 * @param {EvalScenario} scenario
 * @param {string} transcript
 * @returns {GradeResult}
 */
export function gradeTranscript(scenario, transcript) {
  /** @type {AssertionOutcome[]} */
  const outcomes = [];

  for (const assertion of scenario.assertions) {
    let passed = true;
    /** @type {string[]} */
    const failures = [];

    for (const pattern of assertion.must_match ?? []) {
      const re = new RegExp(pattern, "i");
      if (!re.test(transcript)) {
        passed = false;
        failures.push(`missing /${pattern}/i`);
      }
    }

    for (const pattern of assertion.must_not_match ?? []) {
      const re = new RegExp(pattern, "i");
      if (re.test(transcript)) {
        passed = false;
        failures.push(`matched forbidden /${pattern}/i`);
      }
    }

    outcomes.push({
      assertionId: assertion.id,
      description: assertion.description,
      passed,
      reason: passed ? "PASS" : `FAIL (${failures.join("; ")})`,
    });
  }

  const passedCount = outcomes.filter((o) => o.passed).length;
  return {
    scenarioId: scenario.id,
    ok: passedCount === outcomes.length,
    passed: passedCount,
    total: outcomes.length,
    outcomes,
  };
}
