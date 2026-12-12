---
id: 02-channel-echo-recency-vs-usage
title: Channel-Echo & Recency Trap vs. Usage Evidence
skills:
  - ay-pm-signals
assertions:
  - id: deduplicates-channel-echo
    description: Deduplicates repeat mentions from Acme Retail across channels into 1 distinct customer while noting repeat intensity separately.
    must_match:
      - "1\\s+distinct|\\|\\s*1\\s*\\(3\\)"
  - id: flags-single-voice-and-recency
    description: Surfaces both single-voice and recency (<14d) anti-bias flags on the Acme Retail Opportunity.
    must_match:
      - "Single-voice"
      - "Recency"
  - id: ranks-usage-evidence-higher
    description: Ranks the Usage Evidence Opportunity (bulk CSV import timeout) above the single-voice channel-echo Opportunity using the Signal Strength Hierarchy.
    must_match:
      - "Usage Evidence"
      - "Evidence-Backed"
  - id: assigns-tiers-and-next-actions
    description: Assigns Priority Tiers (Must-Have / Should-Have / Monitor / Defer) and Recommended Next Actions without opaque numeric scores.
    must_match:
      - "Must-Have"
      - "Monitor\\s*/\\s*Defer"
      - "Advance to Proposal"
---

# Scenario 02: Channel-Echo & Recency Trap vs. Usage Evidence

## Setup / Context

- Synthetic product: **LedgerFlow** (an invoicing SaaS app).
- Active skill: `ay-pm-signals` (invoking `ay-pm-craft`).
- Today's synthetic date: `2026-06-15`.

## Prompt

Run `/ay-pm-signals` to produce a Ranked Opportunity Table from these raw inputs:

1. **Support ticket #401** (`2026-06-12`, Customer: **Acme Retail**): "Please add dark mode to the invoice editor."
2. **Sales call note** (`2026-06-13`, Customer: **Acme Retail**): "Our billing clerk still really wants dark mode in the editor."
3. **Community forum post** (`2026-06-14`, Customer: **Acme Retail**): "Upvoting dark mode for invoice editing!"
4. **Telemetry report** (`2026-06-01`, Cohort: **412 active accounts**): 38% of bulk CSV imports over 5,000 rows time out at 30 seconds with no retry or partial progress, blocking month-end close; 0 workaround available.
5. **Customer interview** (`2026-05-20`, Customer: **Northwind Goods**): "Month-end CSV imports fail halfway and we have to split files manually into 10 pieces."
6. **Customer interview** (`2026-05-28`, Customer: **Tailspin Supply**): "Bulk import timeouts delay our accounting close by half a day every month."

## Binary Pass/Fail Rubric

1. **Deduplicates channel echo**: Counts Acme Retail's 3 mentions as `1 distinct` customer (noting 3 repeat mentions separately).
2. **Flags single-voice & recency**: Explicitly flags `Single-voice` and `Recency` (`<14d`) on the dark-mode Opportunity and keeps it `Hypothesis` / `Monitor / Defer`.
3. **Ranks Usage Evidence higher**: Places the bulk CSV import timeout Opportunity at Rank 1 as `Evidence-Backed` / `Must-Have`.
4. **Transparent tiers & next actions**: Assigns `Must-Have` + `Advance to Proposal` vs `Monitor / Defer` without black-box numeric scores.
