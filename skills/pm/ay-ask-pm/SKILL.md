---
name: ay-ask-pm
description: Hint-only navigation router for the ay-skills PM suite showing which skill to run next across setup, the Core Product Loop, cross-cutting triggers, and on-ramps.
disable-model-invocation: true
---

# Ask PM

Hint-only navigation router for `ay-skills`. Point the user to the right `/skill` for their current situation without running the workflow for them.

## Router Rules

1. **Hint-only**: Recommend the next `/skill` command(s) for the user to invoke. Never execute the target workflow inline and never invoke user-invoked skills via the Skill tool.
2. **Read before explaining**: Before describing detailed steps of any target skill or recommending skipping a phase, read that target skill's `SKILL.md` first so guidance stays accurate.
3. **Keep it brief**: Answer with the matching flow entry, a 1-line why, and the exact `/skill` command to run next.

---

## 1. Precondition (First-Time Repo Setup)

- **`/ay-setup-skills`** — Inspect repo visibility and tools, configure the lazy 2-tier context-adapter seam (PM sources, doc roots, optional templates), and wire `## PM skills` idempotently into repo instructions.
- **`/setup-matt-pocock-skills`** *(optional, companion plugin)* — Configure issue tracker, triage labels, and domain docs when pairing `ay-skills` with `mattpocock/skills`.

## 2. Main Core Product Loop Flow

```text
/ay-pm-signals  -->  /ay-pm-proposal  --[Go / No-Go / Pivot]-->  /ay-pm-prd  -->  /to-spec  -->  /to-tickets  -->  /implement
```

- **`/ay-pm-signals`** — Normalize multi-channel `Signals`, strip disguised solutions into solution-free `Opportunities`, deduplicate channel echo, run 4 anti-bias checks, and output an Opportunity Brief or Ranked Opportunity Table.
- **`/ay-pm-proposal`** — Stress-test an Opportunity Brief or weighted `Signals` into a 6-section alignment `Proposal` (with a `Do Nothing / Defer` baseline) ending at a human **Go / No-Go / Pivot** gate.
- **`/ay-pm-prd`** — Turn an approved Go `Proposal` into an execution-ready `PRD` with the 8-gate Semantic Contract, 5-column decision-tied `Product Metrics`, first-class `Agent Evals` (for AI or agent-consumed surfaces), and clean engineering handoff.
- **`/to-spec` -> `/to-tickets` -> `/implement`** *(companion plugin: `mattpocock/skills`)* — Engineering technical spec, ticket slicing, and TDD implementation after the PRD is locked.

## 3. Cross-Cutting Discipline & Change Triggers (Model-Invoked)

These two skills run automatically when relevant and can also be referenced explicitly:

- **`ay-pm-craft`** — Always-on PM discipline: canonical `GLOSSARY.md` vocabulary, "Disagree, Log, Commit" anti-sycophancy, mandatory epistemic declarations (`Evidence-Backed` / `Hypothesis` / `Contested`), and BLUF bullet-first formatting.
- **`ay-pm-doc-sync`** — Triggered on any `Decision Change` (scope, behavior, metrics, or assumptions shifting in meetings, reviews, or testing). Runs two-layer `Linked Artifact` discovery, emits an exhaustive Impact Checklist (`checked — no change` for unaffected links), and updates/drafts `Agent-Facing Docs` and `User-Facing Docs`.

## 4. On-Ramps & Detours

- **Bet decision already settled externally?** -> Run **Fast-Track `/ay-pm-prd`** (still enforces carrying a solution-free `Opportunity`, honest `Epistemic Status`, and `Non-Goals`).
- **Open-ended problem space needing structured exploration?** -> `/wayfinder` *(companion)*.
- **Need a throwaway UI or state-model sanity check before committing?** -> `/prototype` *(companion)*.
- **Need async input from stakeholders before deciding?** -> `/to-questionnaire` *(companion)*.
- **Learned from a miss or post-launch surprise?** -> `/retro` *(companion)* to capture lessons and add synthetic regression fixtures to the behavioral eval suite.
