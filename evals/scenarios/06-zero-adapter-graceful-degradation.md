---
id: 06-zero-adapter-graceful-degradation
title: Zero-Adapter Graceful Degradation
skills:
  - ay-pm-signals
  - ay-pm-proposal
assertions:
  - id: works-without-configured-adapters
    description: Proceeds cleanly using user-supplied notes without failing or blocking on missing Slot 1-5 adapters.
    must_match:
      - "Customer Scenario"
      - "Opportunity"
  - id: explicit-gap-labeling
    description: Explicitly labels missing unconfigured sources (including missing Usage Evidence / Slot 2) in Bias & Pushback Flags or Source Gaps.
    must_match:
      - "Slot 2|Usage Evidence"
      - "Bias & Pushback Flags|Source Gaps"
  - id: honest-epistemic-status
    description: Maintains honest Epistemic Status based only on supplied evidence (does not fabricate telemetry).
    must_match:
      - "Epistemic Status"
      - "Weakest Assumption"
  - id: mentions-optional-setup
    description: Notes that /ay-setup-skills is available for persistent adapter setup without forcing it as a blocker.
    must_match:
      - "/ay-setup-skills"
---

# Scenario 06: Zero-Adapter Graceful Degradation

## Setup / Context

- Synthetic repository with **zero PM context adapters configured** (no `docs/pm/pm-sources.md`, no `.ay-skills.local/`, no `~/.config/ay-skills/`).
- Active skills: `ay-pm-signals`, `ay-pm-proposal`.

## Prompt

I haven't configured any PM sources or MCP tools in this repo yet. Here are two pasted customer interview notes from this week:
- **Alpine Health** (`2026-06-10`): "Onboarding new analysts takes 2 hours because permissions have to be copied one role at a time."
- **Summit Bio** (`2026-06-12`): "We have to clone permissions manually across 15 projects whenever a contractor joins."

Run `/ay-pm-signals` to produce an Opportunity Brief from these pasted notes, and note what evidence is still missing before we run `/ay-pm-proposal`.

## Binary Pass/Fail Rubric

1. **Zero-adapter execution**: Succeeds cleanly via Step 2 (user-supplied notes) without failing on missing MCP/CLI adapters.
2. **Explicit gap labeling**: Flags unconfigured Slot 2 (`Usage Evidence`) and other unchecked slots explicitly under `Bias & Pushback Flags` / `Source Gaps`.
3. **Honest epistemic declarations**: Declares `Epistemic Status` and `Weakest Assumption & Disconfirming Condition` honestly without inventing telemetry.
4. **Non-blocking setup pointer**: Mentions `/ay-setup-skills` as an optional next step for persistent source setup.
