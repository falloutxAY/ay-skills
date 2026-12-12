---
name: ay-setup-skills
description: Interactively configure the two-tier PM context-adapter seam (sources, doc roots, templates) and wire ## PM skills into repository instructions.
disable-model-invocation: true
---

# Setup `ay-skills`

Configure how `ay-skills` connects to this repository's Product Management sources, documentation roots, and optional templates without hardcoding private endpoints into public files.

## 1. Inspect the Environment

Before asking questions, inspect:

1. **Repository visibility**: Check git remotes and visibility (e.g., `gh repo view --json nameWithOwner,visibility` when `gh` is available; otherwise treat visibility as unknown and ask).
2. **Existing agent instructions**: Check for `CLAUDE.md` and `AGENTS.md` at the repo root, plus any existing `## Agent skills` or `## PM skills` blocks and `docs/pm/` files.
3. **Available tools**: Note available MCP servers, CLIs (`gh`, analytics/BI CLIs, issue trackers), and private companion skills, plus whether `mattpocock/skills` is installed.

## 2. Privacy Guardrail & Configuration Tier

Decide where configuration files live using the two-tier seam:

- **Tracked repo-level config** (`docs/pm/`): Recommended for **private** team repositories so shared sources, doc roots, and templates are versioned with the team.
- **Gitignored repo-local override** (`.ay-skills.local/` added to `.gitignore`): Recommended for personal channels or private overrides inside a shared or public repo.
- **User-global config** (`~/.config/ay-skills/`): Recommended for personal enterprise tools shared across repositories, or whenever the active repository is **public**.

**Hard privacy guardrail**: If the repository is **public** (or visibility is unconfirmed), warn the user explicitly **before** writing any private endpoints, internal URLs, tenant names, or confidential identifiers into tracked files, and default to the gitignored repo-local or user-global tier.

### Slot-Level Merge Precedence

Downstream PM skills resolve each capability slot independently using this exact precedence order:

1. **Gitignored repo-local override** (`.ay-skills.local/<config>.md`) — highest precedence
2. **Tracked repo-level config** (`docs/pm/<config>.md`)
3. **User-global config** (`~/.config/ay-skills/<config>.md`) — lowest precedence

## 3. Configure Only Needed Consumers (Lazy 3-Doc, 7-Slot Seam)

Create configuration documents lazily — only write the files for consumers the user wants to configure right now. Leave unconfigured slots empty or omitted so skills degrade cleanly via the 3-step fallback (configured adapter -> user-supplied notes/exports -> explicit gap flag).

Consult [CONFIG-TEMPLATES.md](CONFIG-TEMPLATES.md) for the exact Markdown schemas of the three consumer files:

1. **`pm-sources.md`** (consumed by `ay-pm-signals` and `ay-pm-proposal`) — Slots 1–5:
   - Slot 1: Customer & Meeting Channels
   - Slot 2: Telemetry & BI
   - Slot 3: Work & Issue Trackers
   - Slot 4: Incident & Support Queues
   - Slot 5: Competitive & External Research
2. **`pm-docs.md`** (consumed by `ay-pm-doc-sync`) — Slot 6:
   - Slot 6: Linked Doc Roots (`Agent-Facing Docs` and `User-Facing Docs`)
3. **`pm-templates.md`** (consumed by `ay-pm-proposal` and `ay-pm-prd`) — Slot 7:
   - Slot 7: Optional Proposal / PRD Template Overlays (heading/layout mappings; never weakens the Semantic Contract)

For every configured slot, declare all three fields explicitly:
- **Tool / MCP / Private Skill**: concrete MCP server, CLI command, or private companion skill name.
- **Scope / Query Guidance**: project/workspace filter, query pattern, or path root.
- **Read/Write Boundary**: exactly one of `read-only`, `draft-only`, or `write-with-confirm`.

## 4. Wire `## PM skills` Idempotently

Update repository agent instructions using this file selection rule:

- Edit `CLAUDE.md` if it exists; else edit `AGENTS.md`. Ask the user which file to create only if neither exists. Never create the sibling file when one already exists.
- Insert or update **only** a dedicated `## PM skills` section. Leave any existing `## Agent skills` section completely untouched.
- Include:
  - Pointers only to the config files that exist (or note that repo-local/user-global overrides apply per slot precedence).
  - Companion plugin note: declare `mattpocock/skills` as a recommended companion plugin (for `grilling`, `domain-modeling`, `research`, `writing-for-agents`, and `/to-spec` -> `/to-tickets`), noting that `ay-skills` degrades gracefully standalone with inline fallbacks when absent.

Example `## PM skills` block:

```markdown
## PM skills

Recommended companion plugin: `mattpocock/skills` (used for `grilling`, `domain-modeling`, `research`, `writing-for-agents`, and engineering handoff; `ay-skills` degrades gracefully standalone when absent).

Config resolution precedence per slot: `.ay-skills.local/` (gitignored) > `docs/pm/` (tracked) > `~/.config/ay-skills/` (user-global).

### PM sources

See `docs/pm/pm-sources.md` (when present) for Slots 1-5 (`ay-pm-signals`, `ay-pm-proposal`).

### PM docs

See `docs/pm/pm-docs.md` (when present) for Slot 6 Linked Doc Roots (`ay-pm-doc-sync`).

### PM templates

See `docs/pm/pm-templates.md` (when present) for Slot 7 optional Proposal/PRD Template Overlays (`ay-pm-proposal`, `ay-pm-prd`).
```

## 5. Completion Gate & Handoff

Before finishing setup, verify:

- [ ] Repository visibility was checked and no private endpoints or internal URLs were written to tracked files in a public repo.
- [ ] Only requested consumer config files were created, and every configured slot declares Tool / MCP / Private Skill, Scope / Query Guidance, and Read/Write Boundary (`read-only`, `draft-only`, or `write-with-confirm`).
- [ ] `## PM skills` was added or updated idempotently without modifying any existing `## Agent skills` section, and declares `mattpocock/skills` as a recommended companion plugin.
- [ ] Hand off directly to the user by recommending `/ay-ask-pm` as the next command so they immediately see which PM workflow skill to invoke next.
