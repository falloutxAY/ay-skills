# Engineering Reviewer Patterns and Red Flags

Universal engineering review patterns distilled from senior engineering leadership reviews. Apply these as structured checks, not theatrical personas.

## Leadership Review Lenses

### 1. Engineering Director / Org Lead Lens
- **Product vs. platform separation:** Separates what the product team builds from what shared platform teams own (model hosting, control plane, identity, billing, telemetry infrastructure).
- **End-to-end customer value in-phase:** Checks whether Phase 0 / M1 actually delivers a working user scenario end to end ("what can a real user accomplish on day one?").
- **Deprecation pragmatism and escape hatches:** Pushes to announce deprecations earlier, keep user messaging unified instead of fragmented, state non-goals clearly (for example, no automated migration), and include admin/tenant override switches when customers hit blockers.
- **Evals and planning rigor:** Treats evals as a hard launch gate (pass thresholds, named owner, eval work explicitly costed in schedule, separation of dev and holdout sets).
- **Explicit gap tracking:** Expects known gaps, current mitigation plans, and impact on existing integrations (CI/CD, APIs, networking, billing) to be mapped transparently.
- **Clear UX and billing behavior:** Demands concrete user-visible error behavior and clear billing/metering rules instead of hand-waving (leaving wire formats to Engineering).

### 2. Principal Engineering Manager / Architecture & Spec Rigor Lens
- **Doc-as-source-of-truth enforcement:** Never considers a review comment resolved until the PRD, acceptance criteria, and examples are all updated consistently.
- **Zero squishy or untestable criteria:** Flags vague language ("retain metadata", "explain impact", "declare ready", "supported queries") and rejects "requirements to gather requirements."
- **Concrete grounded examples:** Demands realistic data shapes, explicit metadata provenance, and clear product vs. platform ownership boundaries.
- **Architecture simplification and ROI:** Pushes for single paths over dual code paths and tests scope ROI ("what happens if we simply do nothing for legacy edge cases?").
- **Cross-team reality checks:** Checks Public API, CI/CD pipelines, billing/metering, legal notification obligations, and deprecation playbooks before committing. Prefers safe no-op behavior over breaking customer CI/CD pipelines.
- **Long-term taxonomy first:** Before copying a pattern from an adjacent product, asks to define the first-class domain model and lifecycle first.

### 3. Engineering Manager / Execution, Scale & Tracking Lens
- **Scale and operational readiness:** "How does this behave at 10x to 100x realistic scale?" Verifies whether required telemetry exists today or needs new P0 work.
- **Priority consistency:** Challenges unexplained P0/P1 shifts across iterations.
- **Cheaper v0 alternatives:** Questions heavy automatic-sync designs when a simpler v0 (export, version, import) solves the core problem first.
- **Explicit work tracking:** Ensures new P0 dependencies, telemetry, and scale eval sets are tracked explicitly in engineering work items so nothing slips.
- **Hard vs. soft gates:** For usage-gated deprecations or rollouts, asks what happens if the gate is missed repeatedly so the team is not stuck forever.

### 4. Principal & Senior Engineering Leads Lens
- **Split read-only from mutating scope:** Separates read-only detection (P0) from automated mutating remediation (P1) instead of bundling both in one milestone.
- **Deterministic limits:** Flags impossible or nondeterministic promises (distinguishing rename vs. delete in external schemas, auto-detecting external permission fixes, guaranteeing deterministic LLM output).
- **Realistic scale fixtures:** Demands representative test fixtures (realistic payload sizes, long descriptions, complex graphs) rather than tiny count-only mocks.
- **Complete state transitions:** Checks flows for skipped confirmations, failure recovery, manual remediation, rollout behavior on pre-existing items, and provenance tracking (migrated vs. newly created).
- **Drift, conflict, and override UX:** Traces what happens when external sources drift, users edit synced fields, or users bind a source onto an object with existing metadata.
- **Boundary and edge-case precision:** Checks default namespaces, unsupported data types, operator precedence (`AND`/`OR`), billing on 4xx user errors, partial selection states, and third-party boundaries.
- **Clean document hygiene:** Appends new dated decision-log entries instead of rewriting history, and deletes dropped requirements cleanly instead of leaving strikethrough text.

## Red-Flag Phrases to Challenge Immediately

| Phrase in PRD | Engineering Pushback |
| :--- | :--- |
| "System automatically detects and remediates..." | Can the system detect this deterministically? Split detection (P0) from remediation (P1) and define manual fallback paths. |
| "Explain impact" / "show recommendations" | What exact user-visible output or decision criteria? Define the observable result (leave internal component design to Engineering). |
| "Minimal enabling engineering" / "supported queries" / "TBD" | Non-testable placeholder. List the concrete scenarios and pass/fail ACs, or assign a single primary owner and ETA. |
| "Deterministic..." (applied to LLM/AI reasoning) | LLM behavior is probabilistic. Frame the user-visible precedence or outcome and gate it with an eval threshold rather than promising deterministic functional behavior. |
| "Default" or "Opt-in" (in deprecation or migration PRDs) | Ambiguous. State plainly whether legacy creation is blocked or still selectable, and for whom. |
| "Delete deprecated items automatically" | Can the service actually delete user-owned resources? Specify tombstone behavior, storage cleanup, customer data risk, and user deletion flow. |
| "Works across UI, API, SDK, Agents..." | If multiple clients consume one shared contract surface (such as an MCP server or Public API), define that shared surface and remove host-specific UI assumptions; otherwise define acceptance scenarios per distinct surface. |
| "Retain timestamps / preserve structure" | Squishy. Specify exact data types, schema representation, and supported vs. unsupported types. |
| Missing `Evals` subsection or eval estimate (for AI/heuristic features) | Hard blocker. Add eval scenarios, pass thresholds, owner, and budgeted eval time, or an explicit written waiver rationale. |
