# Proposal Template (Default)

Built-in 6-section alignment Proposal template used when Slot 7 (`pm-templates.md`) has no custom Proposal Template Overlay configured.

```markdown
# Proposal: <Concise Bet Title>

## 1. BLUF Decision Ask

- **Recommendation**: <Go with Option B / Pivot / No-Go>
- **Decision Ask**: Approve **Go / No-Go / Pivot** by `<YYYY-MM-DD>` to <concrete commitment>.
- **Decision Owner**: `<Name / Role>`

## 2. Opportunity & Customer Scenario

- **Opportunity**: <Solution-free unmet user need, pain point, or upside bet>
- **Customer Scenario**: <2-3 sentences max naming who the user is, what they are trying to accomplish, where friction/unmet value occurs, and what observable outcome defines success.>

## 3. Evidence & Epistemic Status

- **Epistemic Status**: `Evidence-Backed` | `Hypothesis` | `Contested` — <1-line basis>
- **Provenance**: <Link to Opportunity Brief and primary Signal links>
- **Weakest Assumption & Disconfirming Condition**: <assumption>; disconfirmed if <observable condition>.
- **Validation Plan** *(required when `Hypothesis`)*: <concrete low-cost validation step and stop/go bar, or `N/A — Evidence-Backed`>
- **Accepted Risk / Override**: <None, or logged override and deferred mitigation>
- **Source Gaps**: <None, or explicit unconfigured/offline slot gaps>

## 4. Options & Trade-offs

| Option | Summary | Customer Scenario Impact | Cost / Complexity | Key Risks & Reversibility |
|---|---|---|---|---|
| **Option A: Do Nothing / Defer** | Keep current behavior; revisit if triggers change. | <impact> | Low | <opportunity cost / churn risk> |
| **Option B: <Recommended>** | <concise approach> | <impact> | <Low/Med/High> | <risks & reversibility> |
| **Option C: <Alternative>** | <concise approach> | <impact> | <Low/Med/High> | <risks & reversibility> |

## 5. Non-Goals & Success Direction

- **Non-Goals**:
  - <Explicitly excluded scope item 1>
  - <Explicitly excluded scope item 2>
- **Success Direction**:
  - <Directional customer/business outcome to be quantified in the PRD>

## 6. Linked Artifacts

### Agent-Facing Docs
- `<path or external doc>` — <why linked>

### User-Facing Docs
- `<path or external doc>` — <why linked>

---

**Decision Gate**: Ready for **Go / No-Go / Pivot**. *(Once Go is approved, run `/ay-pm-prd` to produce the execution-ready PRD.)*
```
