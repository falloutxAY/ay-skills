# `ay-skills`

Customer-scenario and data-driven **Product Management skills suite** packaged as a cross-harness plugin for **Claude Code**, **Codex**, and **GitHub Copilot (CLI / VS Code)**.

Built to layer cleanly on top of [`mattpocock/skills`](https://github.com/mattpocock/skills) as a recommended companion plugin, while degrading gracefully standalone with lightweight inline fallbacks when `mattpocock/skills` is not installed.

## Installation

`ay-skills` ships synchronized `.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json` manifests plus per-skill Codex `agents/openai.yaml` policies so all 7 v1 skills behave identically across harnesses.

### Claude Code
```bash
claude plugin marketplace add falloutxAY/ay-skills
claude plugin install ay-skills@ay-skills
```

### Codex
Install from this repository's `.claude-plugin/marketplace.json` and `.claude-plugin/plugin.json` (Codex reads `.claude-plugin/` directly and enforces `agents/openai.yaml` `policy.allow_implicit_invocation` flags).

### GitHub Copilot (CLI / VS Code)
Add this repository as a Copilot plugin marketplace (`falloutxAY/ay-skills`) and install the `ay-skills` plugin. Copilot reads `.claude-plugin/marketplace.json` and `.claude-plugin/plugin.json` directly.

### First-Time Setup in a Repository
Run **`/setup-ay-skills`** to inspect repository visibility, configure the two-tier private context-adapter seam (PM sources, doc roots, optional templates) with public-repo privacy guardrails, and wire `## PM skills` idempotently into `CLAUDE.md` or `AGENTS.md`. Then run **`/ask-pm`** whenever you want a hint on which workflow fits next.

## v1 PM Skills Map (`skills/pm`)

Canonical vocabulary lives in [`GLOSSARY.md`](GLOSSARY.md). See also [`skills/pm/README.md`](skills/pm/README.md).

### User-Invoked Skills (5)
Explicitly disabled for implicit model invocation (`disable-model-invocation: true` and `allow_implicit_invocation: false`) for zero ambient context load:

| Skill | Purpose |
|---|---|
| [`/setup-ay-skills`](skills/pm/setup-ay-skills/SKILL.md) | Configure the 2-tier, 3-doc, 7-slot context-adapter seam and wire `## PM skills` with privacy guardrails. |
| [`/ask-pm`](skills/pm/ask-pm/SKILL.md) | Hint-only navigation router across setup, the Core Product Loop, cross-cutting triggers, and on-ramps. |
| [`/pm-signals`](skills/pm/pm-signals/SKILL.md) | Normalize multi-channel `Signals`, strip disguised solutions, deduplicate channel echo, run 4 anti-bias checks, and weight `Opportunities`. |
| [`/pm-proposal`](skills/pm/pm-proposal/SKILL.md) | Stress-test an `Opportunity` into a 6-section alignment `Proposal` with a `Do Nothing / Defer` baseline ending at a **Go / No-Go / Pivot** gate. |
| [`/pm-prd`](skills/pm/pm-prd/SKILL.md) | Draft an execution-ready `PRD` with an 8-gate Semantic Contract, 5-column decision-tied `Product Metrics`, first-class `Agent Evals`, and `/to-spec` -> `/to-tickets` handoff. |

### Model-Invoked Skills (2)
Always-available foundational disciplines invoked automatically when relevant or via explicit Skill-tool calls from orchestrators:

| Skill | Purpose |
|---|---|
| [`pm-craft`](skills/pm/pm-craft/SKILL.md) | Canonical 19-term vocabulary, "Disagree, Log, Commit" anti-sycophancy, mandatory epistemic declarations, and BLUF bullet-first formatting. |
| [`pm-doc-sync`](skills/pm/pm-doc-sync/SKILL.md) | Triggered on any `Decision Change`; runs two-layer `Linked Artifact` discovery, emits an exhaustive Impact Checklist (`checked — no change` for unaffected links), and syncs `Agent-Facing Docs` and `User-Facing Docs`. |

## Companion Plugin Posture (`mattpocock/skills`)

`ay-skills` recommends installing [`mattpocock/skills`](https://github.com/mattpocock/skills) alongside it rather than cloning or bundling engineering primitives:
- **Reused via explicit Skill-tool calls**: `grilling`, `domain-modeling`, `research`, and `writing-for-agents` (with concise 1-line inline fallbacks when absent).
- **Downstream & adjacent handoffs**: `/to-spec` -> `/to-tickets` -> `/implement`, `/wayfinder`, `/prototype`, `/to-questionnaire`, `/retro`, and `/setup-matt-pocock-skills`.

## Additive Post-v1 Extensibility

Future workflow areas extend `ay-skills` additively without restructuring `skills/pm/`:
- **New skill buckets**: Add sibling folders under `skills/` (e.g., `skills/pm-ops/`, `skills/utilities/`, or non-promoted `skills/in-progress/`) and register promoted skills in `.claude-plugin/plugin.json`.
- **Optional capability slots**: Add new slots to the context-adapter Markdown configs (`pm-sources.md`, `pm-docs.md`, `pm-templates.md`).
- **Router & vocabulary**: Add new sections to `/ask-pm` and additive terms to `GLOSSARY.md`.

## Validation & Development

```bash
npm run validate       # Single-entry Tier 1 deterministic CI validation
npm run check-version  # Verify package.json and .claude-plugin/plugin.json version parity
npm run eval:list      # List Tier 2 behavioral eval scenarios (filter with --skill <name>)
npm run eval:check     # Validate Tier 2 behavioral eval fixture schemas
npm run typecheck      # TypeScript check across scripts/ and test/
npm test               # Automated validator, version-sync & eval-harness test suite
```

See [`evals/README.md`](evals/README.md) for the Tier 2 portable behavioral Agent Eval suite and `/retro` regression-fixture workflow.
