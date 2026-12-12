# `ay-pm-signals` Output Formats

Stateless Markdown templates for single-Opportunity synthesis and batch triage. Update an existing Opportunity document in place when provided.

---

## 1. Opportunity Brief (Single Opportunity)

```markdown
# Opportunity Brief: <Solution-Free Opportunity Title>

- **Priority Tier**: `Must-Have` | `Should-Have` | `Monitor / Defer`
- **Recommended Next Action**: `Advance to Proposal` | `Gather Usage Evidence` | `Validate Hypothesis` | `Reconcile Contested` | `Defer`
- **Epistemic Status**: `Evidence-Backed` | `Hypothesis` | `Contested` — <1-line justification>
- **Weakest Assumption & Disconfirming Condition**: <assumption>; disconfirmed if <observable condition>.
- **Accepted Risk / Override**: <None, or logged override details>

## Customer Scenario

<2-3 sentences max naming who the user is, what they are trying to accomplish, where friction/unmet value occurs, and what observable outcome defines success.>

## Weighted Evidence Summary

- **Distinct Customers / Segments**: `<N> distinct` (`<M> total mentions` — note repeat intensity separately)
- **Signal Breakdown**: Usage Evidence (`<n>`), Customer Feedback (`<n>`), Competitive Intel (`<n>`), Top-Down Ask (`<n>`), Internal Observation (`<n>`)

| Signal Type | Source & Date | Customer / Segment | Raw Observation / Metric (Solution-Free) | Provenance Link & Verbatim Quote |
|---|---|---|---|---|
| Usage Evidence | `<source, YYYY-MM-DD>` | `<cohort>` | `<metric/observation>` | `<link>` |
| Customer Feedback | `<source, YYYY-MM-DD>` | `<customer>` | `<solution-free pain>` | `<link> — "<verbatim quote>"` |

## Bias & Pushback Flags

- <Single-voice / Recency (<14d) / Top-down-only / Disconfirming counter-signals / Missing unconfigured slots>
```

---

## 2. Ranked Opportunity Table (Batch Triage)

Order rows by Priority Tier (`Must-Have` -> `Should-Have` -> `Monitor / Defer`) and Signal Strength Hierarchy (`Usage Evidence` -> Corroborated `Customer Feedback` -> `Competitive Intel` -> `Top-Down Ask` / `Internal Observation`).

```markdown
# Ranked Opportunity Table

- **Sources Checked**: <Slots checked vs. unconfigured/skipped gaps>
- **Triage Date**: `<YYYY-MM-DD>`

| Rank | Opportunity (Solution-Free) & Customer Scenario | Priority Tier | Epistemic Status | Evidence Breakdown (by Subtype) | Distinct Customers (Mentions) | Bias & Pushback Flags | Provenance | Recommended Next Action |
|---|---|---|---|---|---|---|---|---|
| 1 | `<Opportunity>` — `<1-line scenario>` | `Must-Have` | `Evidence-Backed` | UE: 1, CF: 3, CI: 0, TD: 0, IO: 1 | 3 (5) | None | `<links>` | `Advance to Proposal` |
```

Include a concise **Epistemic Notes** block beneath the table listing the `Weakest Assumption & Disconfirming Condition` (and any `Accepted Risk / Override`) for each `Must-Have` and `Should-Have` row.
