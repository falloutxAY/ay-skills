#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { validateEvalSuite, gradeTranscript } from "./lib/eval-harness.mjs";

const args = process.argv.slice(2);
const repoRoot = process.cwd();

const skillIdx = args.indexOf("--skill");
let skillFilter;
if (skillIdx !== -1) {
  const nextArg = args[skillIdx + 1];
  if (!nextArg || nextArg.startsWith("--")) {
    console.error("Usage: --skill <skill-name>");
    process.exit(1);
  }
  skillFilter = nextArg;
}

const gradeIdx = args.indexOf("--grade");
const checkOnly = args.includes("--check");

const suite = validateEvalSuite(repoRoot);
if (!suite.ok) {
  console.error(`Tier 2 eval suite validation failed (${suite.errors.length} error(s)):`);
  for (const err of suite.errors) {
    console.error(`- ${err}`);
  }
  process.exit(1);
}

const scenarios = skillFilter
  ? suite.scenarios.filter((s) => s.skills.includes(skillFilter))
  : suite.scenarios;

if (checkOnly) {
  console.log(`Tier 2 eval suite valid (${scenarios.length} scenario(s)).`);
  process.exit(0);
}

if (gradeIdx !== -1) {
  const scenarioId = args[gradeIdx + 1];
  const transcriptPath = args[gradeIdx + 2];
  if (!scenarioId || !transcriptPath) {
    console.error("Usage: node scripts/eval-runner.mjs --grade <scenario-id> <transcript-file>");
    process.exit(1);
  }
  const scenario = suite.scenarios.find((s) => s.id === scenarioId);
  if (!scenario) {
    console.error(`Unknown scenario id: ${scenarioId}`);
    process.exit(1);
  }
  const transcript = fs.readFileSync(path.resolve(transcriptPath), "utf8");
  const result = gradeTranscript(scenario, transcript);
  console.log(
    `${result.ok ? "PASS" : "FAIL"} ${result.scenarioId} (${result.passed}/${result.total})`,
  );
  for (const o of result.outcomes) {
    console.log(`  [${o.passed ? "PASS" : "FAIL"}] ${o.assertionId}: ${o.description} — ${o.reason}`);
  }
  process.exit(result.ok ? 0 : 1);
}

console.log(`Tier 2 Behavioral Eval Scenarios (${scenarios.length}):`);
for (const s of scenarios) {
  console.log(`- ${s.id} [${s.skills.join(", ")}] (${s.assertions.length} binary assertions) — ${s.title}`);
}
