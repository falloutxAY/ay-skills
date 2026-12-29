# Chief of Staff Intake, Queue & Parallel Dispatch

Use `scripts/cos_board.py` to manage the firewall-safe multi-repo Kanban queue backed by GitHub Issues. Repo mappings and account bindings live strictly in `~/.config/ay-skills/cos-boards.json` (never commit private repo lists to public skill repos).

## Five-Column Contract

| Column | Label | Meaning |
| --- | --- | --- |
| Backlog | `cos:backlog` | Walk ideas and thoughts parked safely; do not auto-start. |
| Queued | `cos:queued` | Approved and clear enough for an agent to pick up. |
| In Progress | `cos:in-progress` | Agent actively working; issue comment links the live T3 thread. |
| Needs Review | `cos:needs-review` | Done and Adversary-checked; summary + PR/file links posted for Ansley. |
| Blocked | `cos:blocked` | Waiting on an external dependency or explicit user decision. |
| Landed | *(closed)* | Merged/pushed, thread settled, worktree pruned. |

## Voice-Dump Intake Flow

When Ansley drops multiple ideas or tasks in one message (including mixed Work and Personal items during a walk):

1. **Split by world and intent:** Map each item to its project alias via `python scripts/cos_board.py projects`. Never pass personal context into Work issues or Work context into Personal issues.
   - Ideas, rough thoughts, or "put in backlog" -> `cos_board.py add --project <alias> --status backlog --title ... --body ...`
   - Clear actionable requests -> `cos_board.py add --project <alias> --status queued ...` (or promote immediately to `in-progress` when dispatching).
2. **Check WIP and dependencies:** Run `python scripts/cos_board.py view --world <world> --format json`. Respect the WIP cap (default 5 active `in-progress` + `needs-review` cards per world). If already at cap, park new items in `queued` and offer a swap.
3. **Dispatch independent work in parallel:**
   - Independent code/repo tasks -> launch parallel `delegate_task` runs with `isolation: "worktree"` (or top-level threads only if Ansley asked for separate threads).
   - Apply [provider routing](../SKILL.md#cross-harness-adversary-default) per card, including follow-ups. Work uses any GitHub Copilot model unless Ansley explicitly requests Antigravity for that task. Keep personal writing preferences separate.
   - Immediately move each started issue to `in-progress` and post the thread link: `python scripts/cos_board.py move --project <alias> --issue <N> --status in-progress --comment "Started in <thread link>"`.
4. **Adversary check -> Needs Review:** Before moving a consequential card to `needs-review`, run a blind critique on a different model family. Post the concise summary, PR/file links, and any unresolved dissent on the issue, then move to `needs-review`.
5. **Confirm receipt in mobile format:** Return a 60-second summary listing what went into **Backlog**, what is now **In Progress** (with `#ID` links), and numbered `1 / 2 / 3` next options.

## Visual Board & Native GitHub Projects Sync

Every `cos_board.py add` and `cos_board.py move` automatically syncs the issue onto the world's native **GitHub Projects v2 Kanban board** when `githubProject` is configured in `~/.config/ay-skills/cos-boards.json` (run `python scripts/cos_board.py sync-projects --world all` to reconcile existing open issues).

When Ansley asks to see the board inline in T3, run:

```bash
python scripts/cos_board.py view --world <work|personal|all> --format html --out <scratch/cos-board.html>
```

Then pass that HTML file to T3 Code's `html_preview` and `html_render` so she gets an instant clickable Kanban view right in chat (matching the live boards in the GitHub mobile app).
