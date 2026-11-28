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

## Context & Lifecycle

**Context Source**:
A configured or ad-hoc origin of product evidence or history (chat, email, meeting notes, documents, trackers, or local ledgers) with an explicit trust tier and read/write boundary.
_Avoid_: Data source, tool, channel, input

**Context State**:
An orthogonal lifecycle marker (`Current`, `Stale`, `Superseded`, or `Retired`) indicating whether an artifact, decision, or source still reflects active truth, independent of its epistemic state (`Evidence-Backed`, `Hypothesis`, `Contested`).
_Avoid_: Doc status, freshness, validity

**Current**:
A Context State indicating an artifact, decision, or commitment is active, authoritative truth.
_Avoid_: Active, live, latest, valid

**Stale**:
A Context State explicitly marked when an artifact or source requires re-verification before being relied upon, without yet being replaced or retired.
_Avoid_: Outdated, old, unverified, expired

**Superseded**:
A Context State explicitly marked when an artifact or decision has been replaced by a newer canonical artifact or Decision Record, requiring a pointer to its replacement.
_Avoid_: Replaced, old version, deprecated, archived

**Retired**:
A Context State explicitly marked when an artifact, bet, constraint, or commitment is no longer required and has no direct replacement, requiring a brief reason and date.
_Avoid_: No longer required, obsolete, deprecated, dead, dropped

**Tombstone**:
An explicit `Superseded` or `Retired` marker—recorded either as top-of-document metadata/banner on writable Markdown or as a pointer entry in a Decision Ledger for read-only external sources—preventing agents from citing replaced or retired context as `Current`.
_Avoid_: Deprecation notice, archive tag, deletion note

## PM Ops & Archaeology

**Decision Record**:
A durable archaeology entry capturing what was decided, why, when, who owned it, supporting Context Sources, and its supersession chain; distinct from a Decision Change, which is a delta event modifying an active Proposal or PRD and triggering holistic doc sync.
_Avoid_: Meeting note, ADR (for product/ops decisions), decision log entry

**Decision Ledger**:
An optional, lightweight, user-owned Markdown index of Decision Records and external Tombstones used to track decision history and supersession across writable and read-only Context Sources.
_Avoid_: Decision DB, wiki log, changelog

**Follow-Up Ledger**:
An optional, lightweight, user-owned Markdown index of Action Items and Open Asks used to track commitments and pending questions across on-demand PM Ops sessions.
_Avoid_: Todo list, task tracker, action log

**Action Item**:
A concrete, assignable execution task with an owner and expected outcome or due window; distinct from an Open Ask, which seeks an answer or decision rather than execution.
_Avoid_: Todo, task, follow-up (when ambiguous), work item

**Open Ask**:
An unanswered question, request for input, or pending decision directed to a specific person or team that is blocking or informing PM work; distinct from an inbound Top-Down Ask (a Signal) and an Action Item (execution work).
_Avoid_: Question, ping, follow-up (when ambiguous), action item

**Dependency**:
A cross-team, technical, or external commitment that another deliverable or milestone relies on, with explicit direction (upstream blocker vs. downstream consumer), owner, and status.
_Avoid_: Blocker (as umbrella), risk, link, handoff

**Stakeholder Brief**:
A Markdown-native, BLUF-formatted communication artifact (status update, executive read-out, leadership brief, or alignment summary) optionally paired with a structured handoff outline for native Office or canvas tools.
_Avoid_: Deck, status email, report, newsletter
