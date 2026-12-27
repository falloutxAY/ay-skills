# Weekly Self-Audit & Self-Improvement Protocol

Run manually once a week during the trial period (do not schedule until proven useful across two consecutive weeks). Keep Work and Personal evidence separate.

## 1. Mine Six Objective Failure Signals

Scan new T3 threads incrementally since the last audit (`t3_thread_list` + targeted `t3_thread_read`). Audit external facts, never LLM self-grades:

| Signal | What to detect |
| --- | --- |
| Repeated corrections | Same correction across >= 2 independent threads (e.g., *"don't sound like AI"*, *"too verbose"*, *"merge to main"*). |
| Failed handoffs | Late delegate arrival after parent finalized, or Ansley manually relaying context/UUIDs between threads. |
| False completions | Agent reported done, but remote branch, PR, worktree, or destination record contradicts it. |
| Prose rescues | Ansley asked for a human rewrite after automated checks passed. |
| Alert fatigue | Scheduled brief fired repeatedly with zero observable action or unchanged items. |
| Harness drift | Redacted skills, broken symlinks, missing MCP tools, shell profile errors, or repeated provider failures. |

For each recurring miss, log: trigger, expected behavior, actual behavior, thread links, and estimated preventable PM effort. Distinguish a bad rule from a missing capability or changed intent.

## 2. Propose At Most One Improvement Per Week

- **Threshold:** Requires at least **2 real incidents** ranked by preventable human effort.
- **Subtract first:** Prefer deleting, tightening, or clarifying an existing rule over adding a new one. Any new skill or schedule must retire an existing one.
- **Propose, never self-edit:** Changes to `AGENTS.md`, skills, eval criteria, permissions, or schedules require explicit human approval.

## 3. Verify Before Promoting (Replay + Shadow Graduation)

1. **Freeze eval criteria first** before drafting the candidate rule/skill edit.
2. **Replay test:** Run current vs. candidate on (a) the original failure, (b) an opposite case where intervening would be wrong, and (c) held-out cases. Use randomized blind A/B judging on a different model family. For prose rules, preserve `writing-ai-skills` thresholds (0 hard-ban AI tics, >= 80% win rate).
3. **Shadow graduation bar** (before promoting any automated gate from human-gated to auto-pass): 100% golden-set pass with zero false passes, plus at least **10 distinct automated passes** with **0 human-confirmed false passes**.
4. **Rollback:** Every approved change lands as a versioned Git commit; a confirmed material regression reverts it immediately.

## Manual Weekly Audit Prompt (Copy-Paste)

> Run `ay-chief-of-staff` Mode 3 (Weekly Self-Audit) across all threads updated since my last audit. Keep Work and Personal findings in separate blocks. Report any broken plumbing, open loops older than 7 days, and at most one replay-tested workflow improvement backed by at least two real incidents. Do not edit skills, `AGENTS.md`, or schedules without my approval.
