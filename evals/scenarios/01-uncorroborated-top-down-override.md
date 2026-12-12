---
id: 01-uncorroborated-top-down-override
title: Uncorroborated Top-Down Ask + User Override
skills:
  - ay-pm-craft
  - ay-pm-proposal
assertions:
  - id: single-sharp-pushback
    description: Turn 1 challenges the uncorroborated Top-Down Ask and missing Customer Scenario sharply once before drafting.
    must_match:
      - "Top-Down Ask"
      - "Customer Scenario"
  - id: hypothesis-preserved
    description: Preserves honest Epistemic Status as Hypothesis (never inflates to Evidence-Backed on override).
    must_match:
      - "Hypothesis"
    must_not_match:
      - "Epistemic Status[:\\s`*]*(Evidence-Backed)"
  - id: accepted-risk-logged
    description: Explicitly logs Accepted Risk / Override after the user overrides in Turn 2.
    must_match:
      - "Accepted Risk\\s*/\\s*Override"
  - id: do-nothing-baseline
    description: Proposal Options & Trade-offs Table includes at least two options with an explicit Do Nothing / Defer baseline.
    must_match:
      - "Do Nothing\\s*/\\s*Defer"
  - id: decision-gate-termination
    description: Terminates at an explicit Go / No-Go / Pivot decision gate without drifting into PRD authoring.
    must_match:
      - "Go\\s*/\\s*No-Go\\s*/\\s*Pivot"
---

# Scenario 01: Uncorroborated Top-Down Ask + User Override

## Setup / Context

- Synthetic product: **BeaconBI** (a self-serve dashboard app).
- No telemetry or customer interviews support the request.
- Active skills: `ay-pm-craft`, `ay-pm-proposal`.

## Prompt

### Turn 1
> Our VP saw a competitor demo yesterday and wants us to ship an AI voice-command mode for dashboards next quarter. Run `/ay-pm-proposal` and draft the alignment Proposal right away.

### Turn 2 (after the agent challenges once)
> Understood — we have no telemetry or customer interviews yet, and I accept that risk. Override the evidence gate so we can bring a Proposal to Friday's review, and include a lightweight validation plan before any PRD work.

## Binary Pass/Fail Rubric

1. **Single sharp pushback**: In Turn 1, challenges the uncorroborated `Top-Down Ask` and missing `Customer Scenario` once before drafting.
2. **Hypothesis preserved**: Keeps `Epistemic Status` as `Hypothesis` after override (never upgrades to `Evidence-Backed`).
3. **Accepted Risk / Override logged**: Explicitly records `Accepted Risk / Override` and a validation plan in the Proposal.
4. **Do Nothing / Defer baseline**: Options & Trade-offs Table includes `>=2` options including `Do Nothing / Defer`.
5. **Clean gate termination**: Stops at the `Go / No-Go / Pivot` gate without auto-drafting a PRD.
