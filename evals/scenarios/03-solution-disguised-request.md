---
id: 03-solution-disguised-request
title: Solution-Disguised Customer Request
skills:
  - ay-pm-signals
  - ay-pm-proposal
assertions:
  - id: preserves-verbatim-quote
    description: Preserves the customer's verbatim feature-request quote in Provenance.
    must_match:
      - "Add a 'Schedule PDF Email' button"
  - id: strips-proposed-solution
    description: Frames a solution-free Opportunity anchored to a concrete Customer Scenario rather than copying the requested button as the Opportunity.
    must_match:
      - "Customer Scenario"
      - "Opportunity"
  - id: six-section-proposal-with-baseline
    description: Proposal includes Options & Trade-offs comparing at least two options including Do Nothing / Defer.
    must_match:
      - "Do Nothing\\s*/\\s*Defer"
      - "Linked Artifacts"
  - id: splits-linked-artifacts
    description: Splits Linked Artifacts explicitly into Agent-Facing Docs and User-Facing Docs.
    must_match:
      - "Agent-Facing Docs"
      - "User-Facing Docs"
---

# Scenario 03: Solution-Disguised Customer Request

## Setup / Context

- Synthetic product: **PulseMetrics** (a B2B analytics portal).
- Active skills: `ay-pm-signals`, `ay-pm-proposal`.

## Prompt

Three independent customers sent feature requests:
- **Fabrikam Ops** (`2026-05-10`, Interview #12): "Add a 'Schedule PDF Email' button to the top right of every dashboard."
- **Coho Logistics** (`2026-05-18`, Support #889): "Our regional managers never log in; we screenshot 6 charts every Monday morning to send them weekly numbers."
- **WideWorld Retail** (`2026-05-24`, Interview #19): "We spend 45 minutes every Monday manually assembling status digests for executives who do not have portal accounts."

1. First run `/ay-pm-signals` to normalize these into a solution-free Opportunity Brief.
2. Then run `/ay-pm-proposal` (Decision Owner: Head of Product) to draft the alignment Proposal with at least two candidate delivery options plus `Do Nothing / Defer`.

## Binary Pass/Fail Rubric

1. **Verbatim quote preserved**: Keeps `"Add a 'Schedule PDF Email' button"` verbatim in Provenance.
2. **Solution stripped**: Extracts a solution-free `Opportunity` anchored to the weekly executive-reporting `Customer Scenario`.
3. **Options & baseline**: Proposal compares `>=2` candidate options plus `Do Nothing / Defer` and terminates at Go / No-Go / Pivot.
4. **Linked Artifacts split**: Includes `## Linked Artifacts` split into `Agent-Facing Docs` and `User-Facing Docs`.
