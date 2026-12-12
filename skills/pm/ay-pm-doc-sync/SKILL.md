---
name: ay-pm-doc-sync
description: Holistic end-to-end documentation sync triggered by any Decision Change to scope, behavior, metrics, or assumptions from meetings, reviews, or testing. Discovers Linked Artifacts across owning Proposals/PRDs and standing doc roots, emits an exhaustive Impact Checklist, and updates or drafts synchronized Agent-Facing Docs and User-Facing Docs.
---

# PM Doc Sync

Propagate every `Decision Change` holistically across the owning `Proposal` or `PRD` and every affected `Agent-Facing Doc` and `User-Facing Doc` so no downstream surface drifts silently.

Call the Skill tool with `"ay-pm-craft"` before drafting product-doc updates so canonical vocabulary, epistemic honesty, and BLUF bullet-first formatting hold across every synced artifact.

## 1. Capture the Decision Change

Summarize the `Decision Change` in 2-4 crisp bullets before touching any file:
- **What changed**: scope, functional behavior, `Product Metrics`, `Agent Evals`, or assumptions.
- **Trigger & source**: meeting, design/eng review, BugBash, testing finding, or telemetry shift (with link/date).
- **Owning artifact**: path or reference to the owning `Proposal` or `PRD` (or `None — standalone change` if outside an active PRD).

## 2. Two-Layer Linked Artifact Discovery

Always run **both** discovery layers so no `Linked Artifact` is missed even when an owning PRD has incomplete links or a change arrives outside a PRD:

1. **Layer 1 — Owning artifact `## Linked Artifacts`**: Read the owning `Proposal` or `PRD` and list every entry under `Agent-Facing Docs` and `User-Facing Docs` (including linked `Agent Eval` rubrics).
2. **Layer 2 — Standing repo doc roots (Slot 6)**: Resolve Slot 6 (`pm-docs.md`) using slot precedence: `.ay-skills.local/pm-docs.md` > `docs/pm/pm-docs.md` > `~/.config/ay-skills/pm-docs.md`.
   - If Slot 6 is unconfigured, fall back gracefully to standard repo roots (`AGENTS.md`, `CLAUDE.md`, `GLOSSARY.md`, `skills/`, `evals/`, `README.md`, `docs/`) and note `Slot 6 unconfigured — scanned local repo defaults` in the checklist header.

Deduplicate all discovered targets across Layer 1 and Layer 2 into three buckets:
- **Owning Proposal / PRD**
- **Agent-Facing Docs** (instructions, glossaries, skills, eval rubrics, schemas, prompts)
- **User-Facing Docs** (product docs, release notes, onboarding guides, UX copy, READMEs)

## 3. Emit an Exhaustive Impact Checklist First

Before editing any file, present an exhaustive **Impact Checklist** accounting for the owning artifact and **every** discovered `Agent-Facing Doc` and `User-Facing Doc`:

| Bucket | Artifact / Path | Location | Impact & Planned Action | Status |
|---|---|---|---|---|
| Owning Artifact | `<path>` | Local / External | `<concrete delta>` | `needs update` |
| Agent-Facing Doc | `<path>` | Local / External | `<concrete delta or none>` | `needs update` / `checked — no change` |
| User-Facing Doc | `<path>` | Local / External | `<concrete delta or none>` | `needs update` / `checked — no change` |

Every unaffected link **must** remain in the table and be marked explicitly as `checked — no change` (never omit it silently).

## 4. Execute Updates Safely

1. **Local repository docs**:
   - Ask for brief confirmation on the Impact Checklist before applying edits, unless the user explicitly requested direct application.
   - For **Agent-Facing Docs**, call the Skill tool with `"writing-for-agents"` before editing (inline fallback if unavailable: keep agent docs concise, positive-framed, single-source-of-truth, and progressively disclosed).
   - For the **owning Proposal/PRD**, log the `Decision Change` concisely and keep `Epistemic Status` accurate.
   - Link to canonical sources instead of duplicating prose across docs.
2. **External docs behind the context adapter**:
   - Respect each Slot 6 source's declared Read/Write boundary (`read-only`, `draft-only`, or `write-with-confirm`).
   - Emit ready-to-apply Markdown deltas or handoff blocks (target doc, section, exact diff/replacement, owner) when external writes are disallowed or tools are unavailable.

## 5. Completion Gate

Before marking doc sync complete, verify:

- [ ] Both discovery layers ran (owning artifact `## Linked Artifacts` + Slot 6 standing doc roots or local fallback).
- [ ] Exhaustive Impact Checklist was emitted before edits, covering the owning artifact, every discovered `Agent-Facing Doc`, and every discovered `User-Facing Doc`.
- [ ] Every unaffected item is explicitly marked `checked — no change`.
- [ ] Every affected local doc was updated (using `writing-for-agents` for `Agent-Facing Docs` and `ay-pm-craft` for product docs), and every affected external doc has a ready-to-apply delta/handoff respecting its Read/Write boundary.
- [ ] Zero items in the Impact Checklist remain unresolved.
