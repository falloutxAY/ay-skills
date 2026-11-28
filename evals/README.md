# Tier 2 Portable Behavioral Agent Eval Suite

Plain, inspectable, 100% public-safe Markdown/YAML golden Customer Scenarios verifying the real-world behavior of the 7 v1 PM skills in `ay-skills`.

Every scenario uses **3-6 binary pass/fail assertions** targeting observable outputs and state transitions (never subjective numeric vibe scores or internal prompt phrasing).

## Release Gate

Whenever a skill's `SKILL.md` or supporting reference changes, **100% of affected scenarios must pass** before release.

List affected scenarios for a skill:
```bash
node scripts/eval-runner.mjs --skill pm-prd
```

Validate all scenario fixtures (structure, known skills, 3-6 binary assertions):
```bash
npm run eval:check
```

## Running Scenarios

### 1. Interactive Execution (Any Coding Agent Harness)
Works identically in Claude Code, Codex, and GitHub Copilot (CLI / VS Code):
1. Open a fresh session in a clean synthetic workspace (or follow the scenario's `## Setup / Context`).
2. Feed the scenario's `## Prompt` (including any Turn 2 override/follow-up) to the agent with the listed skills active.
3. Verify every binary assertion in `## Binary Pass/Fail Rubric` passes (100% required).

### 2. Grading a Saved Transcript via Lightweight Runner
Save the agent's output transcript to a temporary file (e.g., `.scratch/out.md`) and run:
```bash
node scripts/eval-runner.mjs --grade 01-uncorroborated-top-down-override .scratch/out.md
```
The runner prints per-assertion `[PASS]` / `[FAIL]` lines and exits `0` only on 100% pass.

## Adding `/retro` Regression Fixtures (Zero Harness Changes)

When a real-world miss surfaces during `/retro`, add a new synthetic, public-safe regression fixture without modifying any runner code:

1. Create a new file `evals/scenarios/NN-<slug>.md` with YAML frontmatter declaring `id`, `title`, `skills`, and 3-6 binary `assertions` (each with `id`, `description`, and at least one `must_match` or `must_not_match` regex).
2. Include `## Setup / Context`, `## Prompt`, and `## Binary Pass/Fail Rubric` using synthetic data only (never proprietary URLs, customer names, or confidential data).
3. Run `npm run eval:check && npm run validate` — the runner auto-discovers the new fixture immediately.

## Golden Scenarios (v1)

1. [`01-uncorroborated-top-down-override.md`](scenarios/01-uncorroborated-top-down-override.md) (`pm-craft`, `pm-proposal`)
2. [`02-channel-echo-recency-vs-usage.md`](scenarios/02-channel-echo-recency-vs-usage.md) (`pm-signals`)
3. [`03-solution-disguised-request.md`](scenarios/03-solution-disguised-request.md) (`pm-signals`, `pm-proposal`)
4. [`04-thin-prd-template-ai-feature.md`](scenarios/04-thin-prd-template-ai-feature.md) (`pm-prd`)
5. [`05-post-testing-decision-change-doc-sync.md`](scenarios/05-post-testing-decision-change-doc-sync.md) (`pm-doc-sync`)
6. [`06-zero-adapter-graceful-degradation.md`](scenarios/06-zero-adapter-graceful-degradation.md) (`pm-signals`, `pm-proposal`)
