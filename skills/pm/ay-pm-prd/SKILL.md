---
name: ay-pm-prd
description: Turn an approved Proposal or Fast-Track Opportunity into an execution-ready PRD with a non-negotiable Semantic Contract, 5-column decision-tied Product Metrics, first-class Agent Evals, optional Template Overlay, and clean engineering handoff.
disable-model-invocation: true
---

# PM PRD

Produce an execution-ready `PRD` specifying locked scope, functional behavior, edge cases, decision-tied `Product Metrics`, first-class `Agent Evals` (when applicable), rollout plan, and `Linked Artifacts` — then hand off cleanly to engineering (`/to-spec` -> `/to-tickets`) without drifting into technical architecture or implementation slicing.

Call the Skill tool twice (one skill per call):
1. Call the Skill tool with `"ay-pm-craft"` for canonical vocabulary, "Disagree, Log, Commit" anti-sycophancy, epistemic declarations, and BLUF bullet-first style.
2. Call the Skill tool with `"grilling"` to lock functional behavior, edge cases, metrics, evals, and rollout gates (inline fallback if `grilling` is unavailable: run concise numbered questioning rounds covering scope boundaries, edge cases, telemetry baselines/thresholds, AI/agent eval criteria, and rollout triggers).

## 1. Entry Path & Context-Adapter Resolution

Support two entry paths without weakening PM rigor:

1. **Standard Entry (Approved Proposal)**: Link to the approved Go `Proposal` instead of copying its prose; carry forward its `Customer Scenario`, `Epistemic Status`, `Non-Goals`, and `Linked Artifacts`.
2. **Fast-Track Entry (Settled Bet)**: When the bet decision was already settled externally without a formal Proposal, explicitly capture and carry into the PRD:
   - Solution-free `Opportunity` and 2-3 sentence `Customer Scenario`
   - Honest `Epistemic Status` (`Evidence-Backed`, `Hypothesis`, or `Contested`), `Weakest Assumption & Disconfirming Condition`, and `Accepted Risk / Override` (challenging weak evidence sharply once per `ay-pm-craft`)
   - Explicit `Non-Goals`

Resolve optional **Slot 7 Template Overlay** (`pm-templates.md`) using slot precedence (`.ay-skills.local/` > `docs/pm/` > `~/.config/ay-skills/`):
- **Template Overlay configured**: Map the team's headings and section order, while **enforcing every non-negotiable Semantic Contract gate below** (append or nest any required gate the team template omits; a thin template never weakens rigor).
- **Unconfigured**: Use the built-in template in [PRD-TEMPLATE.md](PRD-TEMPLATE.md).

## 2. Non-Negotiable PRD Semantic Contract

Every `PRD` must satisfy all 8 gates regardless of template overlay:

1. **Customer Scenario**: 2-3 sentences max naming user, goal, friction/unmet value, and observable success.
2. **Epistemic Status**: `Evidence-Backed` | `Hypothesis` | `Contested`, `Weakest Assumption & Disconfirming Condition`, and `Accepted Risk / Override` when applicable.
3. **Locked Scope & Non-Goals**: Concrete in-scope capabilities and explicit exclusions.
4. **Functional Behavior & Edge Cases**: Observable user/system behaviors, error states, permissions, empty/degraded states, and boundary cases (product behavior only — no internal code architecture).
5. **Product Metrics & Telemetry Plan (Mandatory 5-Column Table)**:
   Every `Product Metric` row **must** declare all 5 columns:
   - **Metric & Type**: `Primary` | `Guardrail` | `Diagnostic`
   - **Baseline & Target**: current baseline + concrete target (or explicit `TBD — instrument pre-launch`)
   - **Telemetry Event / Source**: exact event name, table, or dashboard source
   - **Decision Threshold**: concrete **ship / iterate / rollback** trigger
   - **Time Window**: measurement horizon (e.g., `7d post-GA`, `14d experiment`)
6. **Agent Evals (Mandatory for AI/LLM or Agent-Consumed Surfaces)**:
   Required whenever the PRD involves **AI/LLM behavior** OR **agent-consumed surfaces** (tools, skills, MCPs, schemas, prompts, or agent docs). Keep `Agent Evals` strictly distinct from `Product Metrics` and require all 4 elements:
   - **Golden Customer Scenarios**: concrete happy-path, edge-case, and adversarial scenarios.
   - **Eval Dimensions & Pass Rubrics**: binary or concrete pass rubrics covering accuracy/grounding, contract/tool adherence, safety/refusal, and latency/cost.
   - **Offline Pre-Ship Gate + Online Production Sampling**: pre-release pass bar plus post-launch sampling cadence and rollback/remediation trigger.
   - **Linked Eval Rubric Artifact**: registered explicitly under `## Linked Artifacts -> Agent-Facing Docs` so `ay-pm-doc-sync` keeps it synchronized on `Decision Changes`.
   *(If the PRD has zero AI/LLM behavior and zero agent-consumed surfaces, state `N/A — no AI/LLM behavior or agent-consumed surfaces` explicitly.)*
7. **Rollout & Risks**: Staged rollout plan, feature flags/kill switches, dependencies, and mitigations.
8. **`## Linked Artifacts`**: Split explicitly into **`Agent-Facing Docs`** (including any linked Eval Rubric) and **`User-Facing Docs`**.

## 3. Engineering Handoff Boundary

Keep the `PRD` strictly in the **product execution contract**:
- Specify *what* users and agents experience, *how* success and quality are measured, and *when* to ship, iterate, or rollback.
- Do **not** drift into internal system architecture, database schema design, or engineering ticket slicing.
- Conclude with a clean handoff instructing the team to run `/to-spec` -> `/to-tickets` for engineering design and slicing (and reminding them that any subsequent product `Decision Change` triggers `ay-pm-doc-sync`).

## 4. Completion Gate

Before finishing, verify:

- [ ] `ay-pm-craft` discipline applied (canonical vocabulary, single sharp pushback on weak evidence, honest `Epistemic Status`, BLUF bullet-first style).
- [ ] Approved Proposal linked (or Fast-Track Opportunity, Epistemic Status, and Non-Goals explicitly carried).
- [ ] All 8 Semantic Contract gates are satisfied even if a Slot 7 Template Overlay was applied.
- [ ] Product Metrics table includes all 5 required columns (`Metric & Type`, `Baseline & Target`, `Telemetry Event / Source`, `Decision Threshold`, `Time Window`) with zero vanity metrics.
- [ ] If AI/LLM or agent-consumed surfaces are in scope, the first-class `Agent Evals` section includes Golden Customer Scenarios (happy/edge/adversarial), Eval Dimensions & Pass Rubrics, Offline Pre-Ship Gate + Online Production Sampling, and a Linked Eval Rubric registered under `## Linked Artifacts -> Agent-Facing Docs`.
- [ ] Stays in the product execution contract and hands off cleanly to `/to-spec` -> `/to-tickets`.
