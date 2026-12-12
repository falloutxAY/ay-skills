---
name: ay-pm-signals
description: Intake multi-channel Signals, strip disguised solutions into solution-free Opportunities, deduplicate channel echo, weigh evidence with anti-bias checks, and output a markdown Opportunity Brief or Ranked Opportunity Table.
disable-model-invocation: true
---

# PM Signals

Normalize heterogeneous inbound `Signals`, cluster them into solution-free `Opportunities` anchored to `Customer Scenarios`, and weigh evidence transparently without opaque numeric scores or proprietary storage.

Call the Skill tool with `"ay-pm-craft"` before synthesizing or drafting outputs. When verifying external or competitive claims, call the Skill tool with `"research"` (inline fallback if unavailable: verify claims directly against cited primary docs/public sources, or flag unverified claims in `Bias & Pushback Flags`).

## 1. Gather Signals (3-Step Graceful Degradation)

Resolve PM sources (Slots 1-5 in `pm-sources.md`) using slot precedence: `.ay-skills.local/pm-sources.md` > `docs/pm/pm-sources.md` > `~/.config/ay-skills/pm-sources.md`.

Follow this 3-step fallback for every needed slot:
1. **Configured adapter**: Fetch automatically via the slot's declared Tool / MCP / Private Skill, respecting its Read/Write boundary.
2. **User-supplied fallback**: If a slot is unconfigured, offline, or unauthenticated, ingest user-pasted notes, meeting transcripts, CSV/JSON exports, or local Markdown files.
3. **Explicit gap labeling**: Never silently pretend a missing channel was checked. Record every unavailable or unchecked source (especially missing `Usage Evidence` from Slot 2) explicitly in `Bias & Pushback Flags` so `Epistemic Status` stays honest.

*(If no PM sources are configured yet and the user wants persistent setup later, remind them they can run `/ay-setup-skills`.)*

## 2. Normalize Every Raw Input (6-Field Signal Record)

Before clustering or ranking, normalize **every** raw input into these 6 fields:

1. **Signal Type**: `Customer Feedback`, `Usage Evidence`, `Competitive Intel`, `Top-Down Ask`, or `Internal Observation`.
2. **Source & Date**: Channel/tool and ISO date (`YYYY-MM-DD`).
3. **Customer / Segment**: Account, cohort, or user segment (explicitly mark `Internal` or `Unknown` when absent).
4. **Customer Scenario**: Who the user is, what they are trying to accomplish, where friction/unmet value occurs, and observable success.
5. **Raw Observation / Metric (solution-free)**: Observed pain, behavior, or quantitative metric stripped of any prescribed feature/solution.
6. **Provenance Link**: URL, ticket/thread ID, file path, or verbatim quote reference.

### Solution-Stripping & Channel-Echo Deduplication

- **Strip disguised solutions**: When a customer or stakeholder asks for a specific feature ("add a CSV export button"), preserve the **verbatim quote in Provenance**, strip the proposed solution, and extract the underlying solution-free `Opportunity` tied to a `Customer Scenario`. If the underlying `Customer Scenario` is unknown, challenge sharply once per `ay-pm-craft` ("Disagree, Log, Commit").
- **Deduplicate channel echo**: Deduplicate by **distinct `(Customer / Account, Customer Scenario)`**. Multiple mentions from the same customer across Slack, calls, and support tickets count as **1 independent voice**; record repeat mentions separately as repeat intensity (e.g., `1 distinct customer (4 repeat mentions)`). A single loud account never earns `Evidence-Backed` status on its own.

## 3. Weigh Evidence & Run Anti-Bias Checks

Rank and evaluate `Opportunities` using this transparent **Signal Strength Hierarchy** (never black-box numeric scores):

1. **`Usage Evidence`** — quantitative telemetry or experiment on a measurable cohort.
2. **Corroborated `Customer Feedback`** — `>=2` distinct customers/segments on the same `Customer Scenario`.
3. **`Competitive Intel`** — verified market gap tied to a target `Customer Scenario`.
4. **`Top-Down Ask` & `Internal Observation`** — flagged as uncorroborated until backed by #1 or #2.

Run all **four mandatory anti-bias checks** on every `Opportunity` and list every triggered warning under `Bias & Pushback Flags`:

1. **Single-voice check**: Only 1 distinct customer/account (regardless of repeat count) -> flag `Single-voice (Hypothesis)`; cannot be `Evidence-Backed` without `Usage Evidence`.
2. **Recency check**: All supporting Signals are `<14 days` old with no historical corroboration -> flag `Recency bias (<14d, no historical corroboration)`.
3. **Top-down-only check**: Supported only by `Top-Down Ask` and/or `Internal Observation` -> flag `Top-down / internal only — uncorroborated`.
4. **Disconfirming counter-signal check**: Actively check for conflicting telemetry, low adoption, churn-free cohorts, or contradictory feedback. Material conflict sets `Epistemic Status` to `Contested` and requires reconciliation before advancing.

## 4. Assign Priority Tier & Recommended Next Action

Classify each `Opportunity` into one tier:

- **`Must-Have`**: Blocks a core `Customer Scenario` with no viable workaround (or creates material churn, trust, or compliance risk) **AND** is `Evidence-Backed` (or has an explicit `Accepted Risk / Override`).
- **`Should-Have`**: Meaningful friction or upside where a workaround exists **AND** is `Evidence-Backed` or backed by corroborating Signals.
- **`Monitor / Defer`**: Single-voice `Hypothesis`, unreconciled `Contested`, low-frequency edge scenario, or uncorroborated `Top-Down Ask` / `Internal Observation`.

Assign exactly one **Recommended Next Action**:
- `Advance to Proposal` (ready for `/ay-pm-proposal`)
- `Gather Usage Evidence`
- `Validate Hypothesis`
- `Reconcile Contested`
- `Defer`

## 5. Emit Stateless Markdown Output

Consult [OUTPUT-FORMATS.md](OUTPUT-FORMATS.md) and output:
- **Opportunity Brief** when analyzing a single `Opportunity`, OR
- **Ranked Opportunity Table** when triaging multiple `Opportunities` in batch.
- When the user provides an existing Opportunity Markdown file, **update it in place** rather than creating a duplicate copy.

## 6. Completion Gate

Before finishing, verify:

- [ ] `ay-pm-craft` discipline applied (canonical vocabulary, anti-sycophancy, BLUF bullet-first style, mandatory epistemic declarations).
- [ ] Every raw input was normalized into the 6-field Signal record with verbatim quotes preserved in Provenance and proposed solutions stripped into solution-free `Opportunities`.
- [ ] Channel echo was deduplicated by distinct `(Customer / Account, Customer Scenario)` with repeat intensity noted separately.
- [ ] Transparent Signal Strength Hierarchy and all 4 mandatory anti-bias checks ran, setting `Contested` on material disconfirming conflict.
- [ ] Every unavailable or unconfigured source (Slots 1-5) is explicitly labeled in `Bias & Pushback Flags`.
- [ ] Output includes evidence counts by Signal subtype, distinct customer count, provenance links, priority tier, and Recommended Next Action.
