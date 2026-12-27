#!/usr/bin/env python3
"""Firewall-safe multi-repo Kanban queue CLI backed by GitHub Issues.

Reads repo and account mappings from ~/.config/ay-skills/cos-boards.json so no
personal or work identifiers live in public skill repositories. Scopes GH_TOKEN
per subprocess using `gh auth token --user <ghUser>` so parallel Work and
Personal agents never race on global `gh auth switch`.
"""

import argparse
import concurrent.futures
import datetime as dt
import html
import json
import os
import subprocess
import sys
from pathlib import Path

DEFAULT_CONFIG = Path.home() / ".config" / "ay-skills" / "cos-boards.json"

STATUS_LABELS = {
    "backlog": ("cos:backlog", "d4c5f9", "Ideas and walk thoughts parked for later"),
    "queued": ("cos:queued", "0e8a16", "Approved and ready for agent dispatch"),
    "in-progress": ("cos:in-progress", "1d76db", "Agent actively working"),
    "needs-review": ("cos:needs-review", "fbca04", "Finished and checked; awaiting review"),
    "blocked": ("cos:blocked", "d93f0b", "Waiting on external decision or dependency"),
}

ALL_STATUS_LABEL_NAMES = {v[0] for v in STATUS_LABELS.values()}
COLUMN_ORDER = ["backlog", "queued", "in-progress", "needs-review", "blocked"]
COLUMN_TITLES = {
    "backlog": "Backlog (Ideas)",
    "queued": "Queued (Ready)",
    "in-progress": "In Progress",
    "needs-review": "Needs Review",
    "blocked": "Blocked",
}


def load_config(config_path: Path) -> dict:
    if not config_path.is_file():
        raise SystemExit(
            f"Missing board config at {config_path}. Create it before running cos_board.py."
        )
    return json.loads(config_path.read_text(encoding="utf-8"))


def get_scoped_token(gh_user: str) -> str:
    proc = subprocess.run(
        ["gh", "auth", "token", "--user", gh_user],
        capture_output=True,
        text=True,
        check=False,
    )
    if proc.returncode != 0 or not proc.stdout.strip():
        raise RuntimeError(
            f"Could not read gh auth token for user '{gh_user}': {proc.stderr.strip()}"
        )
    return proc.stdout.strip()


def run_gh(args: list[str], gh_user: str) -> str:
    token = get_scoped_token(gh_user)
    env = os.environ.copy()
    env["GH_TOKEN"] = token
    proc = subprocess.run(
        ["gh", *args],
        capture_output=True,
        text=True,
        env=env,
        check=False,
    )
    if proc.returncode != 0:
        raise RuntimeError(f"gh {' '.join(args)} failed: {proc.stderr.strip()}")
    return proc.stdout.strip()


def resolve_project(cfg: dict, alias: str, world_filter: str | None = None) -> tuple[str, str, str, dict]:
    needle = alias.strip().lower()
    matches = []
    for world_key, world in cfg.get("worlds", {}).items():
        if world_filter and world_filter != "all" and world_key != world_filter:
            continue
        for proj_key, proj in world.get("projects", {}).items():
            candidates = {proj_key.lower(), proj["repo"].lower(), *[a.lower() for a in proj.get("aliases", [])]}
            if needle in candidates:
                matches.append((world_key, world["ghUser"], proj_key, proj))
    if not matches:
        raise SystemExit(f"Unknown project alias '{alias}'. Run `cos_board.py projects` to see valid aliases.")
    if len(matches) > 1:
        names = ", ".join(f"{w}:{p}" for w, _, p, _ in matches)
        raise SystemExit(f"Ambiguous project alias '{alias}' matched: {names}. Pass --world.")
    return matches[0]


def infer_status(label_names: list[str]) -> str:
    lower = {name.lower() for name in label_names}
    for status in ("blocked", "needs-review", "in-progress", "queued", "backlog"):
        if STATUS_LABELS[status][0] in lower:
            return status
    if "ready-for-human" in lower:
        return "needs-review"
    if "ready-for-agent" in lower:
        return "queued"
    return "backlog"


def cmd_projects(cfg: dict, args) -> int:
    for world_key, world in cfg.get("worlds", {}).items():
        if args.world != "all" and world_key != args.world:
            continue
        print(f"=== {world.get('label', world_key)} (ghUser={world['ghUser']}) ===")
        for proj_key, proj in world.get("projects", {}).items():
            aliases = ", ".join(proj.get("aliases", []))
            print(f"  {proj_key:14} -> {proj['repo']:40} | aliases: {aliases}")
    return 0


def cmd_init_labels(cfg: dict, args) -> int:
    for world_key, world in cfg.get("worlds", {}).items():
        if args.world != "all" and world_key != args.world:
            continue
        gh_user = world["ghUser"]
        for proj_key, proj in world.get("projects", {}).items():
            repo = proj["repo"]
            for status, (label_name, color, desc) in STATUS_LABELS.items():
                run_gh(
                    ["label", "create", label_name, "-R", repo, "--color", color, "--description", desc, "--force"],
                    gh_user,
                )
            print(f"Synced 5 cos:* labels on {world_key}:{proj_key} ({repo})")
    return 0


def sync_issue_to_project(world_cfg: dict, issue_url: str, status: str) -> dict | None:
    proj_meta = world_cfg.get("githubProject")
    if not proj_meta:
        return None
    option_id = proj_meta.get("statusOptions", {}).get(status)
    if not option_id:
        return None
    gh_user = world_cfg["ghUser"]
    raw_item = run_gh(
        ["project", "item-add", str(proj_meta["number"]), "--owner", gh_user, "--url", issue_url, "--format", "json"],
        gh_user,
    )
    item = json.loads(raw_item)
    item_id = item["id"]
    run_gh(
        [
            "project",
            "item-edit",
            "--project-id",
            proj_meta["id"],
            "--id",
            item_id,
            "--field-id",
            proj_meta["statusFieldId"],
            "--single-select-option-id",
            option_id,
        ],
        gh_user,
    )
    return {"projectUrl": proj_meta.get("url"), "itemId": item_id, "column": status}


def cmd_add(cfg: dict, args) -> int:
    world_key, gh_user, proj_key, proj = resolve_project(cfg, args.project, args.world)
    repo = proj["repo"]
    label_name = STATUS_LABELS[args.status][0]
    gh_args = ["issue", "create", "-R", repo, "--title", args.title, "--body", args.body or "", "--label", label_name]
    for extra in args.label or []:
        gh_args.extend(["--label", extra])
    url = run_gh(gh_args, gh_user)
    board_sync = sync_issue_to_project(cfg["worlds"][world_key], url, args.status)
    print(json.dumps({
        "world": world_key,
        "project": proj_key,
        "repo": repo,
        "status": args.status,
        "title": args.title,
        "url": url,
        "githubProject": board_sync,
    }, indent=2))
    return 0


def cmd_move(cfg: dict, args) -> int:
    world_key, gh_user, proj_key, proj = resolve_project(cfg, args.project, args.world)
    repo = proj["repo"]
    issue_num = str(args.issue)
    raw = run_gh(["issue", "view", issue_num, "-R", repo, "--json", "labels,url,state"], gh_user)
    info = json.loads(raw)
    existing_cos = [l["name"] for l in info.get("labels", []) if l["name"].lower() in ALL_STATUS_LABEL_NAMES]

    if args.status == "landed":
        edit_args = ["issue", "edit", issue_num, "-R", repo]
        for lbl in existing_cos:
            edit_args.extend(["--remove-label", lbl])
        if existing_cos:
            run_gh(edit_args, gh_user)
        close_args = ["issue", "close", issue_num, "-R", repo, "--reason", "completed"]
        if args.comment:
            close_args.extend(["--comment", args.comment])
        run_gh(close_args, gh_user)
    else:
        target_label = STATUS_LABELS[args.status][0]
        edit_args = ["issue", "edit", issue_num, "-R", repo, "--add-label", target_label]
        for lbl in existing_cos:
            if lbl.lower() != target_label:
                edit_args.extend(["--remove-label", lbl])
        run_gh(edit_args, gh_user)
        if info.get("state") == "CLOSED":
            run_gh(["issue", "reopen", issue_num, "-R", repo], gh_user)
        if args.comment:
            run_gh(["issue", "comment", issue_num, "-R", repo, "--body", args.comment], gh_user)

    board_sync = sync_issue_to_project(cfg["worlds"][world_key], info["url"], args.status)
    print(json.dumps({
        "world": world_key,
        "project": proj_key,
        "repo": repo,
        "issue": int(issue_num),
        "status": args.status,
        "url": info.get("url"),
        "githubProject": board_sync,
    }, indent=2))
    return 0


def cmd_sync_projects(cfg: dict, args) -> int:
    stale_days = int(cfg.get("staleDays", 14))
    synced = 0
    for world_key, world in cfg.get("worlds", {}).items():
        if args.world != "all" and world_key != args.world:
            continue
        if not world.get("githubProject"):
            print(f"Skipped {world_key}: no githubProject configured")
            continue
        gh_user = world["ghUser"]
        for proj_key, proj in world.get("projects", {}).items():
            cards = fetch_repo_issues(world_key, gh_user, proj_key, proj, stale_days)
            for c in cards:
                sync_issue_to_project(world, c["url"], c["status"])
                synced += 1
                print(f"Synced {world_key}:{proj_key} #{c['number']} -> {c['status']} ({c['title']})")
    print(f"Total synced: {synced}")
    return 0


def fetch_repo_issues(world_key: str, gh_user: str, proj_key: str, proj: dict, stale_days: int) -> list[dict]:
    repo = proj["repo"]
    raw = run_gh(
        ["issue", "list", "-R", repo, "--state", "open", "--limit", "50", "--json", "number,title,labels,url,updatedAt,createdAt"],
        gh_user,
    )
    items = json.loads(raw) if raw else []
    now = dt.datetime.now(dt.timezone.utc)
    cards = []
    for it in items:
        label_names = [l["name"] for l in it.get("labels", [])]
        updated = dt.datetime.fromisoformat(it["updatedAt"].replace("Z", "+00:00"))
        age_days = (now - updated).days
        cards.append({
            "world": world_key,
            "project": proj_key,
            "repo": repo,
            "workspace": proj.get("workspace", ""),
            "number": it["number"],
            "title": it["title"],
            "status": infer_status(label_names),
            "labels": label_names,
            "url": it["url"],
            "updatedAt": it["updatedAt"],
            "ageDays": age_days,
            "stale": age_days >= stale_days,
        })
    return cards


def render_markdown(worlds_data: dict, wip_cap: int) -> str:
    lines = []
    for world_key, payload in worlds_data.items():
        cards = payload["cards"]
        active_wip = sum(1 for c in cards if c["status"] in ("in-progress", "needs-review"))
        wip_flag = f" [OVER WIP CAP {active_wip}/{wip_cap}]" if active_wip > wip_cap else f" (WIP {active_wip}/{wip_cap})"
        lines.append(f"## {payload['label']} Board{wip_flag}")
        if not cards:
            lines.append("- No open cards.")
            lines.append("")
            continue
        for col in COLUMN_ORDER:
            col_cards = [c for c in cards if c["status"] == col]
            if not col_cards:
                continue
            lines.append(f"### {COLUMN_TITLES[col]} ({len(col_cards)})")
            for c in col_cards:
                stale_tag = f" [STALE {c['ageDays']}d]" if c["stale"] else ""
                lines.append(f"- **[{c['project']} #{c['number']}]({c['url']})** {c['title']}{stale_tag}")
        lines.append("")
    return "\n".join(lines).strip()


def render_html(worlds_data: dict, wip_cap: int) -> str:
    sections = []
    for world_key, payload in worlds_data.items():
        cards = payload["cards"]
        active_wip = sum(1 for c in cards if c["status"] in ("in-progress", "needs-review"))
        wip_badge_cls = "badge-warn" if active_wip > wip_cap else "badge-ok"
        cols_html = []
        for col in COLUMN_ORDER:
            col_cards = [c for c in cards if c["status"] == col]
            card_blocks = []
            for c in col_cards:
                stale = f'<span class="stale">STALE {c["ageDays"]}d</span>' if c["stale"] else ""
                card_blocks.append(
                    f'<a class="card" href="{html.escape(c["url"])}" target="_blank">'
                    f'<div class="card-meta"><span class="proj">{html.escape(c["project"])}</span>'
                    f'<span class="num">#{c["number"]}</span>{stale}</div>'
                    f'<div class="card-title">{html.escape(c["title"])}</div>'
                    f'</a>'
                )
            empty = '<div class="empty">Empty</div>' if not card_blocks else "".join(card_blocks)
            cols_html.append(
                f'<div class="col col-{col}">'
                f'<div class="col-head">{html.escape(COLUMN_TITLES[col])} <span class="count">{len(col_cards)}</span></div>'
                f'<div class="col-body">{empty}</div>'
                f'</div>'
            )
        sections.append(
            f'<section class="world">'
            f'<div class="world-head"><h2>{html.escape(payload["label"])} Board</h2>'
            f'<span class="badge {wip_badge_cls}">Active WIP {active_wip}/{wip_cap}</span></div>'
            f'<div class="board-wrap"><div class="board">{"".join(cols_html)}</div></div>'
            f'</section>'
        )
    generated = dt.datetime.now().strftime("%Y-%m-%d %H:%M")
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Chief of Staff Kanban Board</title>
<style>
  * {{ box-sizing:border-box; }}
  html, body {{ margin:0; padding:0; font-family:var(--font-sans, system-ui, -apple-system, Segoe UI, sans-serif); color:var(--foreground, #111); }}
  header {{ display:flex; justify-content:space-between; align-items:baseline; margin-bottom:14px; }}
  .ts {{ color:var(--muted-foreground, #6b7280); font-size:12px; }}
  .world {{ margin-bottom:20px; }}
  .world-head {{ display:flex; align-items:center; gap:10px; margin-bottom:8px; }}
  .world-head h2 {{ margin:0; font-size:15px; font-weight:600; }}
  .badge {{ font-size:11px; padding:2px 8px; border-radius:999px; font-weight:600; }}
  .badge-ok {{ background:var(--secondary, #e5e7eb); color:var(--success, #16a34a); }}
  .badge-warn {{ background:var(--destructive-surface, #fee2e2); color:var(--destructive, #dc2626); }}
  .board-wrap {{ overflow-x:auto; }}
  .board {{ display:grid; grid-template-columns:repeat(5, minmax(132px, 1fr)); gap:8px; min-width:680px; }}
  .col {{ background:var(--card, #f9fafb); border:1px solid var(--border, #e5e7eb); border-radius:var(--radius, 8px); padding:10px; min-height:110px; }}
  .col-head {{ font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:.03em; color:var(--muted-foreground, #6b7280); display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; }}
  .count {{ background:var(--secondary, #e5e7eb); color:var(--foreground, #111); padding:1px 6px; border-radius:999px; font-size:10px; }}
  .col-body {{ display:flex; flex-direction:column; gap:6px; }}
  .card {{ display:block; text-decoration:none; color:inherit; background:var(--popover, #fff); border:1px solid var(--border, #e5e7eb); border-radius:var(--radius, 6px); padding:8px; }}
  .card:hover {{ border-color:var(--primary, #2563eb); }}
  .card-meta {{ display:flex; align-items:center; gap:5px; font-size:10px; color:var(--muted-foreground, #6b7280); margin-bottom:4px; }}
  .proj {{ background:var(--accent-surface, #eff6ff); color:var(--accent, #2563eb); padding:1px 5px; border-radius:4px; font-weight:600; }}
  .stale {{ background:var(--warning-surface, #fef3c7); color:var(--warning, #d97706); padding:1px 4px; border-radius:4px; font-weight:600; margin-left:auto; }}
  .card-title {{ font-size:12px; line-height:1.35; }}
  .empty {{ color:var(--muted-foreground, #9ca3af); font-size:11px; font-style:italic; padding:6px 2px; }}
</style>
</head>
<body>
<header><span class="ts">Live snapshot {generated}</span></header>
{"".join(sections)}
</body>
</html>"""


def cmd_view(cfg: dict, args) -> int:
    stale_days = int(cfg.get("staleDays", 14))
    wip_cap = int(cfg.get("wipCapPerWorld", 5))
    worlds_data = {}
    tasks = []
    for world_key, world in cfg.get("worlds", {}).items():
        if args.world != "all" and world_key != args.world:
            continue
        worlds_data[world_key] = {"label": world.get("label", world_key), "cards": []}
        for proj_key, proj in world.get("projects", {}).items():
            tasks.append((world_key, world["ghUser"], proj_key, proj))

    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        future_map = {
            pool.submit(fetch_repo_issues, w, u, p, cfg_p, stale_days): w
            for (w, u, p, cfg_p) in tasks
        }
        for fut in concurrent.futures.as_completed(future_map):
            w = future_map[fut]
            worlds_data[w]["cards"].extend(fut.result())

    for payload in worlds_data.values():
        payload["cards"].sort(key=lambda c: (COLUMN_ORDER.index(c["status"]), c["project"], -c["number"]))

    if args.format == "json":
        print(json.dumps(worlds_data, indent=2))
    elif args.format == "html":
        html_out = render_html(worlds_data, wip_cap)
        if args.out:
            Path(args.out).write_text(html_out, encoding="utf-8")
            print(f"Wrote HTML board to {args.out}")
        else:
            print(html_out)
    else:
        print(render_markdown(worlds_data, wip_cap))
    return 0


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--config", type=Path, default=DEFAULT_CONFIG, help="Path to cos-boards.json")
    sub = parser.add_subparsers(dest="command", required=True)

    p_proj = sub.add_parser("projects", help="List configured projects and aliases")
    p_proj.add_argument("--world", choices=["work", "personal", "all"], default="all")

    p_init = sub.add_parser("init-labels", help="Create or update cos:* labels across repos")
    p_init.add_argument("--world", choices=["work", "personal", "all"], default="all")

    p_add = sub.add_parser("add", help="Add an idea or task issue to a project repo")
    p_add.add_argument("--project", required=True, help="Project alias or owner/repo")
    p_add.add_argument("--title", required=True)
    p_add.add_argument("--body", default="")
    p_add.add_argument("--status", choices=list(STATUS_LABELS.keys()), default="backlog")
    p_add.add_argument("--world", choices=["work", "personal", "all"], default="all")
    p_add.add_argument("--label", action="append", help="Optional extra GitHub label")

    p_move = sub.add_parser("move", help="Move an issue to a new Kanban column or land/close it")
    p_move.add_argument("--project", required=True)
    p_move.add_argument("--issue", required=True, type=int)
    p_move.add_argument("--status", required=True, choices=[*STATUS_LABELS.keys(), "landed"])
    p_move.add_argument("--comment", default="")
    p_move.add_argument("--world", choices=["work", "personal", "all"], default="all")

    p_view = sub.add_parser("view", help="View live Kanban board across repos")
    p_view.add_argument("--world", choices=["work", "personal", "all"], default="all")
    p_view.add_argument("--format", choices=["md", "json", "html"], default="md")
    p_view.add_argument("--out", help="Optional output file path for HTML")

    p_sync = sub.add_parser("sync-projects", help="Sync open issues to configured GitHub Projects v2 boards")
    p_sync.add_argument("--world", choices=["work", "personal", "all"], default="all")
    return parser


def main() -> int:
    parser = build_parser()
    args = parser.parse_args()
    cfg = load_config(args.config)
    handlers = {
        "projects": cmd_projects,
        "init-labels": cmd_init_labels,
        "add": cmd_add,
        "move": cmd_move,
        "view": cmd_view,
        "sync-projects": cmd_sync_projects,
    }
    return handlers[args.command](cfg, args)


if __name__ == "__main__":
    raise SystemExit(main())
