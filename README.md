# `ay-skills`

Customer-scenario and data-driven **Product Management skills suite** packaged as a cross-harness plugin for **Claude Code**, **Codex**, and **GitHub Copilot (CLI / VS Code)**.

Built to layer cleanly on top of [`mattpocock/skills`](https://github.com/mattpocock/skills) as a recommended companion plugin, while degrading gracefully standalone with lightweight inline fallbacks when `mattpocock/skills` is not installed.

## Installation & Clean Machine Setup

This repo is the single source of truth for personal global instructions ([`instructions/AGENTS.md`](instructions/AGENTS.md)) and personal skills (`ay-*`).

### Local Live Links (Recommended for Copilot CLI/App, T3, VS Code, Antigravity)
On a new machine, clone this repo and run the link script once:
```powershell
git clone https://github.com/falloutxAY/ay-skills.git Q:\ansyeo-personal\ay-skills
.\scripts\link.ps1
```
This creates:
- File symlinks for `~/.copilot/AGENTS.md`, `~/.copilot/copilot-instructions.md`, and `~/.gemini/GEMINI.md` pointing to `instructions/AGENTS.md` (no drift).
- Wrapped VS Code global instructions at `%APPDATA%\Code\User\prompts\ay-global.instructions.md`.
- Live skill links for every `ay-*` skill (plus companion `writing` and `revising` when present) into `~/.copilot/skills` (junctions) and `~/.gemini/config/skills` (symbolic links, since Antigravity skips Windows junctions). Pass `-Targets copilot,agents,gemini` only if you also need `~/.agents/skills`.

Re-run `.\scripts\link.ps1` after adding a new skill folder or updating `instructions/AGENTS.md` (to refresh VS Code's wrapped copy).

### Plugin Manifests (Claude Code / Codex)
`ay-skills` also ships synchronized `.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json` manifests plus per-skill Codex `agents/openai.yaml` policies.

### First-Time Setup in a Repository
Run **`/ay-setup-skills`** to inspect repository visibility, configure the two-tier private context-adapter seam (PM sources, doc roots, optional templates) with public-repo privacy guardrails, and wire `## PM skills` idempotently into `CLAUDE.md` or `AGENTS.md`. Then run **`/ay-ask-pm`** whenever you want a hint on which workflow fits next.

## Personal Skills Map (`ay-*`)

All personal skills carry the **`ay-`** prefix so they are immediately recognizable in slash-command pickers across harnesses. Canonical PM vocabulary lives in [`GLOSSARY.md`](GLOSSARY.md). See also [`skills/pm/README.md`](skills/pm/README.md).

### User-Invoked PM Skills (5)
Explicitly disabled for implicit model invocation (`disable-model-invocation: true` and `allow_implicit_invocation: false`) for zero ambient context load:

| Skill | Purpose |
|---|---|
| [`/ay-setup-skills`](skills/pm/ay-setup-skills/SKILL.md) | Configure the 2-tier, 3-doc, 7-slot context-adapter seam and wire `## PM skills` with privacy guardrails. |
| [`/ay-ask-pm`](skills/pm/ay-ask-pm/SKILL.md) | Hint-only navigation router across setup, the Core Product Loop, cross-cutting triggers, and on-ramps. |
| [`/ay-pm-signals`](skills/pm/ay-pm-signals/SKILL.md) | Normalize multi-channel `Signals`, strip disguised solutions, deduplicate channel echo, run 4 anti-bias checks, and weight `Opportunities`. |
| [`/ay-pm-proposal`](skills/pm/ay-pm-proposal/SKILL.md) | Stress-test an `Opportunity` into a 6-section alignment `Proposal` with a `Do Nothing / Defer` baseline ending at a **Go / No-Go / Pivot** gate. |
| [`/ay-pm-prd`](skills/pm/ay-pm-prd/SKILL.md) | Draft an execution-ready `PRD` with an 8-gate Semantic Contract, 5-column decision-tied `Product Metrics`, first-class `Agent Evals`, and `/to-spec` -> `/to-tickets` handoff. |

### Model-Invoked & Cross-Cutting Skills (6)
Always-available foundational disciplines invoked automatically when relevant or via explicit Skill-tool calls:

| Skill | Purpose |
|---|---|
| [`ay-chief-of-staff`](skills/cos/ay-chief-of-staff/SKILL.md) | Cross-project triage, mobile-first briefs, "done = landed" closer sweeps, and weekly friction-mined self-audits (with a strict Work/Personal firewall). |
| [`ay-pm-craft`](skills/pm/ay-pm-craft/SKILL.md) | Canonical 19-term vocabulary, "Disagree, Log, Commit" anti-sycophancy, mandatory epistemic declarations, and BLUF bullet-first formatting. |
| [`ay-pm-doc-sync`](skills/pm/ay-pm-doc-sync/SKILL.md) | Triggered on any `Decision Change`; runs two-layer `Linked Artifact` discovery, emits an exhaustive Impact Checklist (`checked — no change` for unaffected links), and syncs `Agent-Facing Docs` and `User-Facing Docs`. |
| [`ay-prd-engineering-review`](skills/pm/ay-prd-engineering-review/SKILL.md) | Stress-test PRDs, specs, and one-pagers through engineering manager and tech lead lenses before formal review. |
| [`ay-research-diligence`](skills/research/ay-research-diligence/SKILL.md) | Structured market scans, build-vs-buy evaluations, vendor comparisons, and source-backed research memos. |
| [`ay-slides`](skills/presentations/ay-slides/SKILL.md) | Personal and work presentations. Make offline HTML, then export editable PowerPoint from the same file. |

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
