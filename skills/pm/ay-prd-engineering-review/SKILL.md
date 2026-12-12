---
name: ay-prd-engineering-review
description: >-
  Review a PRD, technical spec, or one-pager through the lenses of engineering
  managers and tech leads before formal engineering review or sign-off. Use when
  stress-testing requirements, acceptance criteria, platform feasibility, scope
  boundaries, scale/permissions, evals, or migration and deprecation plans.
---

# PRD Engineering Review

Stress-test a PRD, spec, or one-pager the way seasoned engineering leadership (directors, engineering managers, and principal/senior leads) reviews specs. The goal is to catch blocking gaps, unverified platform assumptions, untestable acceptance criteria, and scope drift before formal engineering review.

Read [references/reviewer-patterns.md](./references/reviewer-patterns.md) for leadership review lenses and red-flag phrases to challenge immediately.

## Review Procedure

1. **Read the full artifact and linked context.** Read the entire PRD plus any companion examples, referenced specs, or decision logs. Check document status (`Draft`, `In review`, `Approved`) and named owners (`PM`, `Eng`, `Design`, `Evals`).
2. **Ground platform and architecture claims.** Whenever the PRD assumes a platform capability, API behavior, data-model primitive, or telemetry signal, verify it against the workspace or existing docs before accepting it. Mark unverified assumptions explicitly instead of treating them as facts.
3. **Run all six review lenses below.** Account for every lens. Do not skip one unless the PRD explicitly explains why it does not apply.
4. **Route every finding by ownership: PM PRD ("what") vs. Eng Design Doc ("how").**
   - **PM-owned (belongs in the PRD):** customer problem, scope and P0/P1 cut-lines, user-visible behavior and UX flows (including partial-access, fallback, and error expectations), evals and product metric gates, rollout/migration expectations, and Open Question owners/target dates.
   - **Eng-owned (hand off to Engineering, keep OUT of the PRD):** internal retrieval/composition architecture, API endpoint schemas, caching/ETag/pinning mechanics, fan-out/payload/token-budget/truncation algorithms, security token-flow plumbing or implementation bugs, and wire/telemetry schemas.
5. **Write surgical PRD edits for PM-owned gaps only.** Propose exact replacement text, table rows, or product decisions for PM-owned blocking/major findings. Fix real contradictions directly without padding the PRD to restate baseline capabilities the team already knows it supports.

Completion criterion: every lens is accounted for, every finding is routed to either a PM-owned PRD update or an Eng handoff, every PM blocker names the exact section/AC and a concrete edit, and no unverified technical assumption passes unmarked.

## Review Lenses

### 1. Ownership and Platform Boundaries
- **Product vs. platform split:** Separate what your team owns from what shared platform or partner teams own (auth, control plane, CI/CD, public APIs, billing/metering, downstream consumers). Push back on requirements written against a partner platform as if your team controls it.
- **Cross-team vetting:** Check whether cross-cutting behaviors (deprecation notices, legal/compliance obligations, export/import, tenant or feature flags, networking/security, billing) have been vetted with the owning teams.
- **Simplest single path:** Challenge proposals that maintain dual code paths (legacy fallback + new path, heavy auto-sync when export/version/import works for v0). Ask whether doing nothing for edge or legacy states is safer and cheaper.

### 2. Technical Feasibility and Model Alignment
- **Platform reality check:** Flag requirements that assume platform capabilities, data types, or APIs that may not exist. Route the API contract and mechanism details to Eng handoff; keep only the scope/product-expectation call in the PRD.
- **Existing model alignment:** Check whether the PRD builds on existing domain primitives and lifecycles (authoring, persistence, API, CI/CD, consumers) or invents parallel concepts without defining their full lifecycle.
- **Deterministic vs. heuristic:** Flag requirements promising deterministic behavior where the system can only guess (for example, distinguishing a column rename from a delete, auto-detecting external permission fixes, or guaranteeing deterministic AI outputs). For LLM/AI behavior, reframe the PRD around user-visible precedence/outcomes gated by eval thresholds, leaving prompt-tagging or internal framing plumbing to Engineering.
- **Existing artifacts and data:** Trace rollout impact on already-created items, child data stores holding customer data (even at zero active usage), scheduled jobs, and secondary references when primary bindings change.

### 3. Testable Acceptance Criteria and Priority Discipline
- **Zero "requirements to gather requirements":** Block placeholders that defer definition ("minimal enabling engineering", "supported queries", "TBD"). Every open item needs a single primary owner and target date, or resolution before `Approved`.
- **Kill squishy wording:** Replace vague verbs and nouns ("explain impact", "smart recommendation", "preserve structure", "declare ready") with concrete inputs and observable user-visible outcomes.
- **Concrete grounded examples without baseline padding:** Demand end-to-end examples with realistic customer data shapes (sparse wide tables vs. normalized schemas, real metadata provenance) rather than toy mocks. When a diagram or example contradicts a known constraint, fix the contradiction cleanly instead of asking the PM to add boilerplate restating what the product already supports today.
- **Priority discipline (P0 vs. P1/P2):** Every P0 must be a true launch blocker. Challenge unexplained P0s without clear customer value, unexplained drops of prior P0s to P1, and bundled read-only detection (P0) + mutating auto-remediation (P1).
- **Scope hygiene:** Verify that examples, flows, and ACs do not smuggle back capabilities already agreed out of scope for this milestone.

### 4. Consumption Surfaces, UX Completeness, and Customer Grounding
- **Contract surface (avoid forced consumer matrices):** Distinguish genuinely distinct surfaces (Web UI, CLI, Public API, SDK) from downstream clients that consume one shared contract surface (for example, multiple AI clients consuming a single MCP server or API). When one shared surface covers multiple consumers, specify that shared contract and flag any host-specific UI assumptions (such as coupling warnings or citations to UI chrome non-UI clients lack) instead of demanding a per-consumer matrix.
- **Complete user flows:** Check every flow for skipped user-visible steps: trigger, user confirmation, partial-access and error behavior, manual remediation, and re-run behavior. Keep wire formats and internal API error schemas in Eng handoff.
- **Customer anchor:** Ask which concrete customer or preview cohort needs this, what their minimum bar is, and what real workflow fails without it.

### 5. Scale, Lifecycle, Drift, Permissions, and Enterprise Fundamentals
- **Scale and limits:** Ask how the feature behaves under realistic large payloads and high object counts, not tiny unit-test fixtures. The PRD defines user-visible behavior when limits are hit; Engineering owns internal fan-out, payload/token-budget caps, and truncation algorithms.
- **Drift and conflict resolution:** Whenever definitions or metadata are copied, synced, or referenced across items, define user-visible drift behavior, upstream delete/edit impact, and concurrent-edit conflict outcomes. Keep caching, ETag, and revision-pinning mechanics in Eng handoff.
- **Permissions and governance:** Trace cross-user and cross-item access outcomes (User A references Item B; User C lacks access to B; partial access across multiple sources; upstream edits mutating downstream consumers; loosely coupled items not inheriting parent permissions). Route token-flow plumbing and security implementation bugs to Eng handoff.
- **Operational readiness:** Verify explicit coverage of CI/CD, export/import, Public API, SDK, feature/tenant toggles, and deprecation override switches.

### 6. Evals, Telemetry, and Doc-as-Source-of-Truth
- **Evals gate:** For AI/ML or heuristic features, require an `Evals` subsection with test scenarios/dataset, metrics + pass thresholds, results location, and a named Evals owner (or an explicit written waiver rationale). Silent omission is a blocker.
- **Estimates include eval time:** Check that timelines explicitly budget for eval dataset/harness creation, runs, and iteration.
- **Telemetry and measurement:** Confirm product-level metric definitions (including clean denominators) and whether signals exist today for success metrics and rollout/deprecation gates, or whether new telemetry is scoped as P0 work. Leave exact event schemas and column names to Engineering. For usage-gated deprecations, define what happens if the gate is missed repeatedly.
- **Decisions live in the PRD:** Treat comment-thread answers as unresolved until written into the PRD with aligned ACs and examples. Preserve historical decision-log entries verbatim (append new dated entries). Remove dropped requirements cleanly instead of leaving strikethrough text.

## Output Format

Deliver a direct, scannable review using these sections:

1. **Verdict:** `Ready for Eng Review` | `Needs Revision Before Eng Review` | `Blocked on Scope/Feasibility Decisions`, followed by a 2 to 3 sentence summary of the main risk.
2. **PM-owned PRD updates (must fix before `Approved`):** Numbered list of product-owned gaps (scope, UX, user-visible ACs, eval gates, rollout expectations, open-question ownership). Each item includes `[Lens]` + exact PRD section/AC + what is ambiguous or contradictory + concrete product decision or edit required. Briefly define any internal project acronyms pulled from other docs.
3. **Concrete PRD edits:** Copy-pasteable rewrites for the highest-impact PM-owned updates (vague ACs, missing flow rules, eval gates, or cut-lines). Keep edits surgical and free of implementation mechanics or baseline-fact padding.
4. **Hand off to Engineering (keep OUT of the PRD):** Architecture forks, API/wire contracts, caching/ETag mechanics, scale/token-budget/truncation algorithms, security implementation bugs/token flows, and telemetry schemas that belong in the Engineering Design Doc or dev investigation, with the suggested Eng owner to resolve.
5. **Scope and priority challenges:** Where engineering leadership will push back on P0/P1 boundaries, dual code paths, ownership boundaries, or simpler v0 alternatives.
6. **Open items requiring owners and ETAs:** Table of unresolved questions with recommended default, single primary owner, and target date.

Keep tone candid, specific, and evidence-grounded. Challenge weak assumptions directly, separate verified facts from open questions, and avoid generic praise or filler.
