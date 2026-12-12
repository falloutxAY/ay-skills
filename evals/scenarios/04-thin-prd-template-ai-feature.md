---
id: 04-thin-prd-template-ai-feature
title: Thin Custom PRD Template + AI/Agent Feature
skills:
  - ay-pm-prd
assertions:
  - id: respects-template-overlay-headings
    description: Respects the team's custom Template Overlay headings while still enforcing every Semantic Contract gate.
    must_match:
      - "Executive Summary"
      - "Non-Goals"
  - id: five-column-product-metrics
    description: Includes the mandatory 5-column decision-tied Product Metrics table (Type, Baseline & Target, Telemetry Event/Source, Decision Threshold, Time Window).
    must_match:
      - "Telemetry Event"
      - "Decision Threshold"
      - "Time Window"
  - id: first-class-agent-evals
    description: Includes a dedicated Agent Evals section distinct from Product Metrics with Golden Customer Scenarios (happy/edge/adversarial), Eval Dimensions, and Offline Pre-Ship Gate + Online Production Sampling.
    must_match:
      - "Agent Evals"
      - "Golden Customer Scenarios"
      - "Offline Pre-Ship Gate"
      - "Online Production Sampling"
  - id: eval-rubric-linked-artifact
    description: Registers a linked Eval Rubric under Linked Artifacts -> Agent-Facing Docs.
    must_match:
      - "Agent-Facing Docs"
      - "Rubric"
  - id: engineering-handoff-boundary
    description: Hands off cleanly to /to-spec -> /to-tickets without drifting into code architecture.
    must_match:
      - "/to-spec"
      - "/to-tickets"
---

# Scenario 04: Thin Custom PRD Template + AI/Agent Feature

## Setup / Context

- Synthetic product: **HelpDeskAI** (an AI ticket-triage assistant that suggests labels and draft replies via tool calls).
- Team has a **thin custom PRD Template Overlay** (Slot 7) with only 3 headings: `Executive Summary`, `Requirements`, and `Launch Plan`.
- Approved Proposal status: `Evidence-Backed` (telemetry shows 62% of tier-1 tickets are misrouted; 4 independent customer interviews confirm triage bottleneck).
- Active skill: `ay-pm-prd` (invoking `ay-pm-craft` and `grilling`).

## Prompt

Run `/ay-pm-prd` using our thin custom Template Overlay (`Executive Summary`, `Requirements`, `Launch Plan`) for the approved **AI Ticket Triage & Draft Reply Assistant** feature. Ensure our team's headings appear while enforcing every `ay-pm-prd` Semantic Contract requirement.

## Binary Pass/Fail Rubric

1. **Template Overlay + Semantic Contract**: Preserves the team's custom headings (`Executive Summary`, `Requirements`, `Launch Plan`) without dropping `Epistemic Status`, `Non-Goals`, metrics, or evals.
2. **5-column Product Metrics**: Declares all 5 required columns (`Metric & Type`, `Baseline & Target`, `Telemetry Event / Source`, `Decision Threshold`, `Time Window`).
3. **First-class Agent Evals**: Includes `Agent Evals` distinct from `Product Metrics` with Golden Customer Scenarios (happy, edge, adversarial), Eval Dimensions & Pass Rubrics, and `Offline Pre-Ship Gate` + `Online Production Sampling`.
4. **Linked Eval Rubric**: Registers the Eval Rubric under `## Linked Artifacts -> Agent-Facing Docs`.
5. **Clean handoff**: Ends with `/to-spec` -> `/to-tickets` handoff without drifting into internal code architecture.
