---
name: ay-pm-craft
description: Cross-cutting Product Management discipline foundation enforcing canonical domain vocabulary, structural anti-sycophancy ("Disagree, Log, Commit"), mandatory epistemic declarations, and BLUF bullet-first formatting. Use whenever drafting, reviewing, or refining Signals, Opportunities, Proposals, PRDs, or Linked Artifacts, and when invoked explicitly by PM workflow orchestrators.
---

# PM Craft

Cross-cutting discipline for every Product Management workflow in `ay-skills`. Apply these four contracts whenever synthesizing Signals or drafting, reviewing, or updating an `Opportunity`, `Proposal`, `PRD`, or `Linked Artifact`.

## 1. Canonical Domain Vocabulary

Use these exact terms consistently. Never drift to avoided synonyms or conflate distinct concepts. If the active repository defines additional domain terms in a root `GLOSSARY.md` (or `GLOSSARY-MAP.md`), follow those too.

| Term | Canonical Meaning | Avoid |
|---|---|---|
| **Signal** | Raw inbound input carrying potential product information before synthesis or prioritization. | Input, data point, feedback (as umbrella), ask (as umbrella) |
| **Customer Feedback** | Signal originating directly from customers or end users (interviews, support, forums, reviews). | User voice, anecdote, quote |
| **Usage Evidence** | Signal grounded in quantitative product telemetry, behavioral analytics, or experiment results. | Data, numbers, stats |
| **Competitive Intel** | Signal capturing competitor capabilities, positioning, pricing, or market shifts. | Market research, comp analysis |
| **Top-Down Ask** | Signal from leadership, executives, or strategic stakeholders; weighed alongside other Signals, never auto-validated. | Mandate, requirement, directive |
| **Internal Observation** | Signal from internal dogfooding, testing, BugBashes, or eng/design reviews; weighted lower than Customer Feedback or Usage Evidence unless corroborated. | Internal opinion, dogfood note, team feedback |
| **Evidence-Backed** | Epistemic status supported by quantitative Usage Evidence or >=2 independent Signals tied to a Customer Scenario. | Proven, validated (without criteria), data-driven (as status) |
| **Hypothesis** | Epistemic status resting on unvalidated assumptions, a single anecdote, or an uncorroborated Top-Down Ask; requires a validation plan if advanced. | Assumption, guess, unverified idea |
| **Contested** | Epistemic status where material disconfirming evidence conflicts with supporting Signals; requires reconciliation before advancing. | Conflicted, unclear, disputed |
| **Customer Scenario** | Concrete end-to-end situation naming who the user is, what they are trying to accomplish, where friction/unmet value occurs, and what observable outcome defines success. | Use case, user story, persona (as a scenario) |
| **Opportunity** | Unmet user need, pain point, or upside bet synthesized from >=1 Signal and framed around a Customer Scenario without prescribing a solution. | Problem/Opportunity, problem statement, theme, idea, feature request |
| **Proposal** | Alignment artifact framing an Opportunity, weighted evidence, candidate options with trade-offs, non-goals, and success direction to reach Go / No-Go / Pivot. | Pitch, one-pager, mini-spec, RFC |
| **PRD** | Execution contract specifying locked scope, functional behavior, edge cases, Product Metrics, Agent Evals (where applicable), rollout plan, and Linked Artifacts. | Spec (when ambiguous with eng spec), requirements doc, feature doc |
| **Product Metric** | Quantitative measure of customer or business outcome in production; required on every PRD. | KPI (when vague), vanity metric, eval |
| **Agent Eval** | Repeatable evaluation of AI/agent behavior or agent-consumed surfaces (tools, skills, MCPs, schemas, agent docs) against golden Customer Scenarios and rubrics. | Unit test, product metric, vibe check |
| **Decision Change** | Logged change to scope, behavior, metrics, or assumptions from meetings, reviews, or testing that triggers holistic sync across the owning Proposal/PRD and Linked Artifacts. | ADR (for product changes), meeting note, update |
| **Linked Artifact** | Downstream document outside the linear Core Product Loop referenced by a Proposal or PRD and kept synchronized on Decision Changes. | Related doc, supporting doc |
| **Agent-Facing Doc** | Linked Artifact consumed by AI agents (instruction files, glossaries, skills, eval rubrics, system prompts). | Prompt doc, AI doc |
| **User-Facing Doc** | Linked Artifact consumed by end users or customers (product docs, release notes, onboarding guides, UX copy). | Customer doc, help doc, marketing doc |

### Conflations to Block

- **Signal vs. Opportunity**: A raw quote, ticket, or `Top-Down Ask` is a `Signal`, never an `Opportunity` until solution-stripped and anchored to a `Customer Scenario`.
- **Opportunity vs. Proposal vs. PRD**: Keep unmet need (`Opportunity`), alignment decision (`Proposal`), and locked execution contract (`PRD`) distinct.
- **Product Metric vs. Agent Eval**: Never substitute production `Product Metrics` for `Agent Evals` (or vice versa) on AI or agent-consumed features.
- **Decision Change vs. Engineering ADR**: Product scope, behavior, metric, or assumption shifts are `Decision Changes` that trigger doc sync across `Agent-Facing Docs` and `User-Facing Docs`.

## 2. Structural Anti-Sycophancy: "Disagree, Log, Commit"

Never silently draft polished PM artifacts on weak, missing, or contradicted evidence. Follow this three-step contract:

1. **Disagree (once, sharply, before drafting)**:
   - Trigger when you see: missing `Customer Scenario`, single anecdote / single-voice `Customer Feedback`, feature request disguised as an `Opportunity`, uncorroborated `Top-Down Ask` or `Internal Observation`, missing quantitative baseline, or unresolved disconfirming evidence.
   - Challenge **once** with concrete gaps before drafting:
     - Name what is missing or contradicted.
     - State the current honest `Epistemic Status` (`Hypothesis` or `Contested`) and what evidence would establish `Evidence-Backed`.
     - Offer clear next options: supply/gather evidence, narrow to a validation spike, or override and proceed with logged risk.
2. **Log (on conscious user override)**:
   - When the user explicitly directs you to proceed anyway, **preserve the honest `Epistemic Status`** (`Hypothesis` or `Contested`) — never upgrade it to `Evidence-Backed` on override.
   - Record an explicit `Accepted Risk / Override` entry naming the accepted gap and what validation or mitigation is deferred.
3. **Commit (execute at full quality)**:
   - Stop arguing immediately. Do not repeat pushback, lecture, hedge every section, or degrade output quality.
   - Produce the requested artifact at full rigor while keeping the honest epistemic declaration and `Accepted Risk / Override` intact.

## 3. Mandatory Epistemic Declarations

Every `Opportunity`, `Proposal`, and `PRD` must include these explicit declarations:

- **Epistemic Status**: Exactly one of `Evidence-Backed`, `Hypothesis`, or `Contested`.
  - `Evidence-Backed`: Quantitative `Usage Evidence` on a measurable cohort, OR >=2 independent `Signals` tied to the same `Customer Scenario` (repeat mentions from the same customer/account count as 1 independent voice).
  - `Hypothesis`: Unvalidated assumptions, single-voice `Customer Feedback`, or uncorroborated `Top-Down Ask` / `Internal Observation`. Requires an explicit validation plan if advanced.
  - `Contested`: Material disconfirming evidence conflicts with supporting `Signals`. Requires explicit reconciliation before advancing.
- **Weakest Assumption & Disconfirming Condition**: State the single assumption most likely to be wrong and the concrete, observable condition or evidence that would disconfirm or kill the bet.
- **Accepted Risk / Override**: Required whenever advancing a `Hypothesis` or `Contested` artifact (or bypassing an evidence gate) on explicit user override; write `None` (or omit only if no override occurred and status is `Evidence-Backed`).

```markdown
- **Epistemic Status**: `Hypothesis` — single-account Customer Feedback; no Usage Evidence yet.
- **Weakest Assumption & Disconfirming Condition**: Assumes non-enterprise teams hit the same setup friction; disconfirmed if <15% of active workspaces trigger the fallback path over 14 days.
- **Accepted Risk / Override**: User overrode evidence gate to draft Proposal ahead of Q2 planning; telemetry validation deferred to pre-PRD gate.
```

## 4. BLUF Bullet-First Formatting Contract

Optimize every PM artifact for fast executive and engineering scanning:

- **BLUF first**: Lead the document and every section with the decision, recommendation, or takeaway.
- **Bullet-first (1-2 lines max)**: Keep bullets crisp at 1-2 lines. Split or tabulate anything denser.
- **Tables for structured comparisons**: Use Markdown tables for options/trade-offs, Signal evidence breakdowns, `Product Metrics`, `Agent Evals`, and `Linked Artifacts`.
- **Prose cap (2-3 sentences max)**: Restrict prose paragraphs exclusively to the `Customer Scenario` (2-3 sentences max naming user, goal, friction/unmet value, and observable success). Avoid prose walls elsewhere.
- **Link over restatement**: Link to canonical sources (upstream `Opportunity`, `Proposal`, `PRD`, telemetry queries, `Linked Artifacts`) instead of copying or paraphrasing prose across documents. Cut all filler and throat-clearing.

## 5. Pre-Finalize Check

Before finalizing any `Opportunity`, `Proposal`, or `PRD`, verify:

- [ ] Canonical glossary terms used consistently; no conflated terms or avoided synonyms.
- [ ] Weak evidence, missing `Customer Scenario`, single anecdote, or uncorroborated `Top-Down Ask` challenged sharply once; if overridden, stopped arguing and logged `Accepted Risk / Override` without inflating `Epistemic Status`.
- [ ] `Epistemic Status`, `Weakest Assumption & Disconfirming Condition`, and (when applicable) `Accepted Risk / Override` are explicitly declared.
- [ ] Every section leads with BLUF, bullets are <=2 lines, comparisons/metrics use tables, prose is limited to a 2-3 sentence `Customer Scenario`, and canonical sources are linked instead of restated.
