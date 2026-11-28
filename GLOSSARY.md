# Product Management Core Loop

Canonical vocabulary for the v1 customer-scenario and data-driven Product Management skills suite in `ay-skills`.

## Signals & Evidence

**Signal**:
A raw inbound input carrying potential product information before synthesis or prioritization.
_Avoid_: Input, data point, feedback (as umbrella), ask (as umbrella)

**Customer Feedback**:
A Signal originating directly from customers or end users through interviews, support channels, forums, or reviews.
_Avoid_: User voice, anecdote, quote

**Usage Evidence**:
A Signal grounded in quantitative product telemetry, behavioral analytics, or experiment results.
_Avoid_: Data, numbers, stats

**Competitive Intel**:
A Signal capturing competitor capabilities, positioning, pricing, or market shifts.
_Avoid_: Market research, comp analysis

**Top-Down Ask**:
A Signal originating from leadership, executives, or strategic stakeholders; weighed alongside other Signals rather than treated as an auto-validated Opportunity.
_Avoid_: Mandate, requirement, directive

**Internal Observation**:
A Signal originating from internal dogfooding, testing, BugBashes, or engineering and design reviews; weighted lower than direct Customer Feedback or Usage Evidence unless corroborated.
_Avoid_: Internal opinion, dogfood note, team feedback

**Hypothesis**:
An epistemic state for an Opportunity or Proposal whose claims rest on unvalidated assumptions, a single anecdote, or an uncorroborated Top-Down Ask, requiring an explicit validation plan if advanced.
_Avoid_: Assumption, guess, unverified idea

**Evidence-Backed**:
An epistemic state for an Opportunity or Proposal supported by weighted evidence from either quantitative Usage Evidence or at least two independent Signals tied to a Customer Scenario.
_Avoid_: Proven, validated (without criteria), data-driven (as a status)

**Contested**:
An epistemic state for an Opportunity or Proposal where material disconfirming evidence conflicts with supporting Signals, requiring explicit reconciliation before advancing.
_Avoid_: Conflicted, unclear, disputed

## Core Product Loop

**Customer Scenario**:
A concrete, end-to-end situation naming who the user is, what they are trying to accomplish, where friction or unmet value occurs, and what observable outcome defines success.
_Avoid_: Use case, user story, persona (as a scenario)

**Opportunity**:
An unmet user need, pain point, or upside bet synthesized from one or more Signals and framed around a Customer Scenario without prescribing a solution.
_Avoid_: Problem/Opportunity, problem statement, theme, idea, feature request

**Proposal**:
An alignment artifact that frames an Opportunity, its weighted evidence, candidate solution options with trade-offs, non-goals, and high-level success criteria to reach a go, no-go, or pivot decision.
_Avoid_: Pitch, one-pager, mini-spec, RFC

**PRD**:
An execution contract specifying locked scope, detailed functional behavior, edge cases, measurable Product Metrics, Agent Evals where applicable, rollout plan, and Linked Artifacts for engineering and design handoff.
_Avoid_: Spec (when ambiguous with engineering spec), requirements doc, feature doc

**Product Metric**:
A quantitative measure of customer or business outcome in production; required on every PRD.
_Avoid_: KPI (when vague), vanity metric, eval

**Agent Eval**:
A repeatable evaluation of AI/agent behavior or agent-consumed surfaces (tools, skills, MCPs, schemas, agent docs) against golden Customer Scenarios and rubrics; required on any PRD involving AI or agent-consumed behavior.
_Avoid_: Unit test, product metric, vibe check

## Artifact Graph

**Decision Change**:
A logged change to scope, behavior, metrics, or assumptions arising from meetings, reviews, or testing that triggers a holistic sync across the owning Proposal or PRD and its Linked Artifacts.
_Avoid_: ADR (for product changes), meeting note, update

**Linked Artifact**:
A downstream document outside the linear Core Product Loop that is referenced by a Proposal or PRD and kept synchronized when product decisions change.
_Avoid_: Related doc, supporting doc

**Agent-Facing Doc**:
A Linked Artifact consumed by AI agents, such as instruction files, glossaries, skills, eval rubrics, or system prompts.
_Avoid_: Prompt doc, AI doc

**User-Facing Doc**:
A Linked Artifact consumed by end users or customers, such as product documentation, release notes, onboarding guides, or UX copy.
_Avoid_: Customer doc, help doc, marketing doc
