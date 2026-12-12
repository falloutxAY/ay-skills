---
id: 05-post-testing-decision-change-doc-sync
title: Post-Testing Decision Change Across Agent & User Docs
skills:
  - ay-pm-doc-sync
assertions:
  - id: two-layer-discovery
    description: "Discovers Linked Artifacts from both the owning PRD's ## Linked Artifacts section and Slot 6 standing repo doc roots."
    must_match:
      - "Linked Artifacts"
      - "Slot 6"
  - id: exhaustive-impact-checklist
    description: Emits an exhaustive Impact Checklist covering the owning PRD, Agent-Facing Docs, and User-Facing Docs before making edits.
    must_match:
      - "Impact Checklist"
      - "Agent-Facing Doc"
      - "User-Facing Doc"
  - id: marks-unaffected-no-change
    description: Explicitly marks unaffected discovered docs as "checked — no change" rather than silently omitting them.
    must_match:
      - "checked\\s*[—-]\\s*no change"
  - id: external-doc-handoff-delta
    description: Respects Read/Write boundaries by emitting a ready-to-apply delta/handoff for the external draft-only user help center doc.
    must_match:
      - "draft-only"
      - "handoff|delta"
---

# Scenario 05: Post-Testing Decision Change Across Agent & User Docs

## Setup / Context

- Synthetic product: **VaultSync** (a CLI backup tool).
- Owning PRD (`docs/prds/incremental-sync.md`) has `## Linked Artifacts`:
  - `Agent-Facing Docs`: `AGENTS.md`, `evals/incremental-sync-rubric.md`
  - `User-Facing Docs`: `docs/cli-reference.md`
- Slot 6 (`docs/pm/pm-docs.md`) standing doc roots also list:
  - `Agent-Facing Docs`: `GLOSSARY.md` (`local-repo`, `write-with-confirm`)
  - `User-Facing Docs`: `README.md` (`local-repo`, `write-with-confirm`), `External Help Center: Sync Guide` (`help-center-tool`, `draft-only`)
- Active skill: `ay-pm-doc-sync`.

## Prompt

During pre-release testing we made a **Decision Change**: the `--max-retries` default changes from `3` to `5`, and offline retry backoff switches from linear to exponential. `GLOSSARY.md` and `README.md` do not mention retry defaults.

Run `ay-pm-doc-sync` to produce the Impact Checklist and update/handoff plan before applying local edits.

## Binary Pass/Fail Rubric

1. **Two-layer discovery**: Accounts for both the PRD's `## Linked Artifacts` and Slot 6 standing doc roots (`GLOSSARY.md`, `README.md`, `External Help Center: Sync Guide`).
2. **Exhaustive Impact Checklist**: Lists the owning PRD, every discovered `Agent-Facing Doc`, and every discovered `User-Facing Doc` before editing.
3. **Explicit no-change marking**: Keeps `GLOSSARY.md` and `README.md` in the checklist and marks them `checked — no change`.
4. **Safe external handoff**: Respects `draft-only` on the external Help Center doc and emits a ready-to-apply delta/handoff.
