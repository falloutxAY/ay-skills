---
name: ay-chief-of-staff
description: Executive Chief of Staff for voice-dump task intake, multi-repo Kanban queuing and parallel dispatch, mobile briefs, landing open work, and weekly self-audits of recurring agent friction.
---

# Chief of Staff

Single front door for capturing ideas, queuing and dispatching parallel work, closing open loops, and auditing recurring agent friction across projects. Route and close; do not draft PRDs or duplicate existing domain skills.

## Hard Firewall (One Front Door, Two Ledgers)

Project-to-repo and GitHub account mappings live strictly in local `~/.config/ay-skills/cos-boards.json` (never in public repos). Keep **Work** and **Personal** worlds strictly isolated:

- Never pull personal context (career search, personal finance, side projects) into work repos, enterprise MCP queries, or work briefs.
- Never paste work-confidential evidence into personal repos or personal threads.
- When Ansley mixes Work and Personal items in one voice dump, split them at intake into their separate worlds and scoped GitHub accounts (`scripts/cos_board.py` enforces per-account tokens with zero global account switching).

## Mode 1: Voice-Dump Intake, Kanban Queue & Parallel Dispatch

When Ansley dumps ideas or tasks to line up, asks to work on queued items in parallel, or wants to view the Kanban board, read [`references/board.md`](references/board.md) and use `scripts/cos_board.py`.

## Mode 2: Executive Brief (Mobile-First Triage)

Run when Ansley asks *"what needs me?"*, requests a morning/weekly brief, or wants cross-project prioritization.

1. Inspect live state across the requested world(s): `scripts/cos_board.py view`, active unsettled threads (`t3_thread_list`), open PRs, unpushed commits, lingering worktrees, and outputs from existing scheduled collectors (read them as quiet inputs; do not re-run their scans unless stale or failed).
2. Rank items by cost of delay and reversibility.
3. Deliver a **60-second speakable brief**:
   - **At most 3 ranked decisions**, each with a **bold recommendation**, one-line reason, and numbered `1 / 2 / 3` options answerable by voice.
   - **Ignoring today:** one explicit line naming what was deliberately deprioritized so nothing quietly steals focus.
   - If nothing needs Ansley and coverage is complete, stop in one sentence.

## Mode 3: Closer Sweep ("Done = Landed")

Run at the end of a work block or when open loops pile up.

1. Reconcile `cos:in-progress` and `cos:needs-review` issues against live PRs, unpushed branches, unsettled threads, and worktrees. Flag cards untouched for 14+ days.
2. Group unfinished items into **Land now** (merge/push, close issue as `landed`, settle thread, prune worktree), **Park with expiry**, or **Discard**.
3. Present one batch for single-word approval. Always confirm before shared-team pushes, destructive deletions, or external sends.

## Mode 4: Weekly Self-Audit & Self-Improvement

When auditing recent threads, mining recurring corrections, or proposing skill/workflow changes, read [`references/self-audit.md`](references/self-audit.md) and follow every gate strictly.

## Cross-Harness Adversary Default

Before presenting or moving any consequential deliverable to `needs-review` (PRDs, security/permission calls, GA dates, career docs, financial model assumptions), run an independent blind critique on a **different model family** via `delegate_task`. Report only what survived, plus unresolved dissent.

- **Work:** Choose any available GitHub Copilot model for each task, including writing, enterprise verification and review. Switch model families within Copilot for independent critiques. Use Antigravity (agy) only when Ansley explicitly requests it for that task. If Copilot is unavailable, report the blocker instead of switching providers.
- **Personal:** Keep independent reviews on GitHub Copilot and human-voice prose passes on Antigravity (`gemini-4-neon`).

## 30-Day Kill Switch (Started 2026-12-27)

Review on **2027-01-26** against four external metrics normalized per completed task:

1. **50%+ drop** in repeated corrections and *"pushed?"* / *"merge?"* chases.
2. **Zero** manual cross-thread UUID relays, falsely reported completions, or silently redacted skills.
3. **30%+ drop** in prose-rescue requests after checks pass.
4. **Under 10 min/week** of maintenance time, with at least 3x verified effort saved.

If maintenance exceeds time saved for two consecutive weeks, or Ansley ignores most briefs, retire the lowest-value automation or delete this skill and keep only the plumbing fixes.
