# Context-Adapter Config Templates

Starter schemas for the three lazy consumer config documents in `ay-skills`. Create only the files the user configures.

Slot-level merge precedence across tiers:
`.ay-skills.local/<file>` (gitignored) > `docs/pm/<file>` (tracked) > `~/.config/ay-skills/<file>` (user-global).

---

## 1. `pm-sources.md` (Slots 1-5)

Consumed by `ay-pm-signals` and `ay-pm-proposal`.

```markdown
# PM Sources (Slots 1-5)

## Slot 1: Customer & Meeting Channels
- **Tool / MCP / Private Skill**: `<tool-or-unconfigured>`
- **Scope / Query Guidance**: `<channels, call-notes folder, or customer tag filters>`
- **Read/Write Boundary**: `read-only`

## Slot 2: Telemetry & BI
- **Tool / MCP / Private Skill**: `<tool-or-unconfigured>`
- **Scope / Query Guidance**: `<product telemetry tables, dashboards, or experiment queries>`
- **Read/Write Boundary**: `read-only`

## Slot 3: Work & Issue Trackers
- **Tool / MCP / Private Skill**: `<tool-or-unconfigured>`
- **Scope / Query Guidance**: `<project/repo scope and issue/work-item query rules>`
- **Read/Write Boundary**: `read-only` | `draft-only` | `write-with-confirm`

## Slot 4: Incident & Support Queues
- **Tool / MCP / Private Skill**: `<tool-or-unconfigured>`
- **Scope / Query Guidance**: `<support queue tags, incident severity/product filters>`
- **Read/Write Boundary**: `read-only`

## Slot 5: Competitive & External Research
- **Tool / MCP / Private Skill**: `<tool-or-unconfigured>`
- **Scope / Query Guidance**: `<competitor list, docs/changelog sources, or web search scope>`
- **Read/Write Boundary**: `read-only`
```

---

## 2. `pm-docs.md` (Slot 6)

Consumed by `ay-pm-doc-sync`.

```markdown
# PM Linked Doc Roots (Slot 6)

## Agent-Facing Docs
- **Tool / MCP / Private Skill**: `local-repo` (or `<external-doc-tool>`)
- **Scope / Query Guidance**: `AGENTS.md`, `GLOSSARY.md`, `skills/`, `evals/`
- **Read/Write Boundary**: `write-with-confirm`

## User-Facing Docs
- **Tool / MCP / Private Skill**: `local-repo` (or `<external-doc-tool>`)
- **Scope / Query Guidance**: `README.md`, `docs/`
- **Read/Write Boundary**: `draft-only` | `write-with-confirm`
```

---

## 3. `pm-templates.md` (Slot 7)

Consumed by `ay-pm-proposal` and `ay-pm-prd`. Template Overlays customize headings and layout only; they never weaken mandatory Semantic Contract gates.

```markdown
# PM Template Overlays (Slot 7)

## Proposal Template Overlay
- **Tool / MCP / Private Skill**: `<local-file-path-or-tool>`
- **Scope / Query Guidance**: `<path or heading mapping to the 6-section Proposal contract>`
- **Read/Write Boundary**: `read-only`

## PRD Template Overlay
- **Tool / MCP / Private Skill**: `<local-file-path-or-tool>`
- **Scope / Query Guidance**: `<path or heading mapping to the PRD Semantic Contract>`
- **Read/Write Boundary**: `read-only`
```
