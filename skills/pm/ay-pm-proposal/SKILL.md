---
name: ay-pm-proposal
description: Stress-test an Opportunity Brief or weighted Signals into a concise 6-section alignment Proposal ending at an explicit Go / No-Go / Pivot decision gate.
disable-model-invocation: true
---

# PM Proposal

Turn an Opportunity Brief or weighted `Signals` into a concise, decision-oriented alignment `Proposal` that terminates cleanly at an explicit human **Go / No-Go / Pivot** decision gate without drifting into PRD authoring.

Call the Skill tool twice (one skill per call):
1. Call the Skill tool with `"ay-pm-craft"` for canonical vocabulary, "Disagree, Log, Commit" anti-sycophancy, epistemic declarations, and BLUF bullet-first style.
2. Call the Skill tool with `"grilling"` to stress-test the `Opportunity`, candidate options, and non-goals (inline fallback if `grilling` is unavailable: run 1-3 concise numbered questioning rounds covering decision owner, Customer Scenario, options/trade-offs, non-goals, and validation gaps).

## 1. Validate Inputs & Context-Adapter Slots

1. **Upstream evidence (Slots 1-5)**: Accept an Opportunity Brief, weighted `Signals`, or raw notes. If additional evidence is needed, resolve `pm-sources.md` via slot precedence (`.ay-skills.local/` > `docs/pm/` > `~/.config/ay-skills/`) using 3-step graceful degradation (configured adapter -> user-supplied notes/exports -> explicit gap flag in Evidence & Epistemic Status).
2. **Epistemic challenge (`ay-pm-craft`)**: If the `Customer Scenario` is missing, the `Signal` is an uncorroborated `Top-Down Ask`, or evidence is single-voice / `Contested`, challenge sharply **once** before drafting. On explicit user override, stop arguing, preserve the honest `Epistemic Status` (`Hypothesis` or `Contested`), and record `Accepted Risk / Override`.
3. **Optional Proposal Template Overlay (Slot 7)**: Resolve `pm-templates.md` via slot precedence. If a Proposal Template Overlay is configured, map its headings/layout while preserving **all 6 non-negotiable Proposal contract sections**. If unconfigured, use [PROPOSAL-TEMPLATE.md](PROPOSAL-TEMPLATE.md).

## 2. Stress-Test Options & Alignment Boundaries

Before drafting, resolve any open decision branches with the user:
- Who is the **Decision Owner** and what exact **Go / No-Go / Pivot** decision is requested?
- What are at least **two candidate options** (always including an explicit **`Do Nothing / Defer`** baseline)?
- What are the sharp **Non-Goals** (explicitly out of scope for this bet)?
- If `Epistemic Status` is `Hypothesis`, what is the concrete **Validation Plan** (or logged `Accepted Risk / Override`)?
- Which downstream `Agent-Facing Docs` and `User-Facing Docs` belong under `## Linked Artifacts`?

## 3. Draft the 6-Section Proposal

Write a crisp, BLUF, bullet-first `Proposal` containing all 6 required sections (see [PROPOSAL-TEMPLATE.md](PROPOSAL-TEMPLATE.md)):

1. **BLUF Decision Ask & Decision Owner**: Recommended option, explicit Go / No-Go / Pivot ask, and decision owner.
2. **Opportunity & Customer Scenario**: Solution-free `Opportunity` statement + a 2-3 sentence `Customer Scenario`.
3. **Evidence & Epistemic Status**:
   - `Epistemic Status` (`Evidence-Backed`, `Hypothesis`, or `Contested`) with provenance links (link upstream Opportunity Brief instead of restating prose).
   - `Weakest Assumption & Disconfirming Condition`.
   - `Validation Plan` (mandatory whenever status is `Hypothesis`) and/or `Accepted Risk / Override`.
   - Explicit gap flags for any unconfigured/unavailable PM sources.
4. **Options & Trade-offs Table**: At least 2 candidate options, **always** including an explicit **`Do Nothing / Defer`** baseline row comparing Customer Scenario impact, cost/complexity, risks, and reversibility.
5. **Non-Goals & Success Direction**: Concrete non-goals and directional customer/business outcomes (reserve detailed 5-column `Product Metrics` and `Agent Evals` for the PRD).
6. **`## Linked Artifacts`**: Split explicitly into **`Agent-Facing Docs`** and **`User-Facing Docs`** so downstream doc-sync scope is visible from the alignment stage.

## 4. Terminate at the Go / No-Go / Pivot Decision Gate

Stop cleanly at the human alignment gate:
- Present the explicit **Go / No-Go / Pivot** decision prompt to the Decision Owner.
- Do **not** auto-draft a PRD or technical spec in the same run.
- State the human next step cleanly: once **Go** is approved, invoke `/ay-pm-prd` to draft the execution-ready PRD (or invoke `/ay-pm-doc-sync` if alignment changes any existing product decision).

## 5. Completion Gate

Before finishing, verify:

- [ ] `ay-pm-craft` discipline applied (canonical vocabulary, single sharp pushback on weak evidence, honest `Epistemic Status`, BLUF bullet-first style).
- [ ] All 6 required Proposal sections are present (even when an optional Slot 7 Template Overlay was applied).
- [ ] Options & Trade-offs Table includes `>=2` candidate options and an explicit `Do Nothing / Defer` baseline.
- [ ] `Hypothesis` Proposals include an explicit Validation Plan or logged `Accepted Risk / Override`.
- [ ] `## Linked Artifacts` is split into `Agent-Facing Docs` and `User-Facing Docs`.
- [ ] Workflow terminates at the explicit Go / No-Go / Pivot gate without drifting into PRD authoring.
