# PRD Template (Default)

Built-in execution-ready PRD template used when Slot 7 (`pm-templates.md`) has no custom PRD Template Overlay configured.

```markdown
# PRD: <Feature / Capability Name>

## 1. BLUF & Upstream Link

- **Execution Summary**: <1-2 line summary of locked scope and target outcome>
- **Upstream Proposal**: <Link to approved Go Proposal, or `Fast-Track (settled bet)`>
- **Owner & Target Milestone**: `<PM Owner>` | `<Target Date / Milestone>`

## 2. Opportunity, Customer Scenario & Epistemic Status

- **Opportunity**: <Solution-free unmet user need, pain point, or upside bet>
- **Customer Scenario**: <2-3 sentences max naming who the user is, what they are trying to accomplish, where friction/unmet value occurs, and what observable outcome defines success.>
- **Epistemic Status**: `Evidence-Backed` | `Hypothesis` | `Contested` — <1-line basis>
- **Weakest Assumption & Disconfirming Condition**: <assumption>; disconfirmed if <observable condition>.
- **Accepted Risk / Override**: <None, or logged override details>

## 3. Locked Scope & Non-Goals

- **In Scope**:
  - <Capability 1>
  - <Capability 2>
- **Non-Goals**:
  - <Explicit exclusion 1>
  - <Explicit exclusion 2>

## 4. Functional Behavior & Edge Cases

- **Core Flows**:
  - <Observable behavior 1>
  - <Observable behavior 2>
- **Edge Cases, Permissions & Degraded States**:
  - <Edge case / error handling / fallback behavior>

## 5. Product Metrics & Telemetry Plan

| Metric & Type | Baseline & Target | Telemetry Event / Source | Decision Threshold (Ship / Iterate / Rollback) | Time Window |
|---|---|---|---|---|
| **<Primary Metric>** (`Primary`) | Baseline: `<val>` -> Target: `<val>` (or `TBD — instrument pre-launch`) | `<event / table>` | Ship: `>= X`; Iterate: `Y..X`; Rollback: `< Y` | `<e.g., 14d post-GA>` |
| **<Guardrail Metric>** (`Guardrail`) | Baseline: `<val>` -> Limit: `<val>` | `<event / table>` | Rollback if breached by `> Z%` | `<e.g., 7d canary>` |
| **<Diagnostic Metric>** (`Diagnostic`) | Baseline: `<val>` -> Watch: `<val>` | `<event / table>` | Investigate if `<condition>` | `<e.g., 14d>` |

## 6. Agent Evals *(Required for AI/LLM or Agent-Consumed Surfaces)*

*(If strictly non-AI and no agent-consumed surfaces, replace with: `N/A — no AI/LLM behavior or agent-consumed surfaces.`)*

- **Golden Customer Scenarios**:
  - *Happy Path*: `<scenario>`
  - *Edge Case*: `<scenario>`
  - *Adversarial*: `<scenario>`
- **Eval Dimensions & Pass Rubrics**:
  | Dimension | Binary / Concrete Pass Rubric | Target Gate |
  |---|---|---|
  | Accuracy / Grounding | `<pass rule>` | `<e.g., >=95% / 100% on golden set>` |
  | Contract / Tool Adherence | `<pass rule>` | `100%` |
  | Safety / Refusal | `<pass rule>` | `100%` |
  | Latency / Cost | `<p95 latency & token/cost ceiling>` | `<threshold>` |
- **Offline Pre-Ship Gate**: `<blocking CI / pre-release eval requirement>`
- **Online Production Sampling**: `<sampling rate, cadence, and rollback/remediation trigger>`
- **Linked Eval Rubric**: `<path to eval rubric registered under Linked Artifacts -> Agent-Facing Docs>`

## 7. Rollout & Risks

- **Rollout Stages**: Internal dogfood -> Canary (`<X%>`) -> GA
- **Kill Switch / Rollback**: `<toggle and rollback criteria>`
- **Key Risks & Mitigations**:
  - `<Risk>` -> `<Mitigation>`

## 8. Linked Artifacts

### Agent-Facing Docs
- `<Eval Rubric path>` — Agent Eval rubric kept in sync on Decision Changes
- `<AGENTS.md / GLOSSARY.md / skill / schema path>` — <why linked>

### User-Facing Docs
- `<Product docs / release notes / onboarding guide>` — <why linked>

---

**Engineering Handoff**: Ready for `/to-spec` -> `/to-tickets`. *(Trigger `ay-pm-doc-sync` on any subsequent Decision Change.)*
```
