"""Unit tests for skills/cos/ay-chief-of-staff/scripts/cos_board.py."""

import importlib.util
import unittest
from pathlib import Path

SCRIPT_PATH = (
    Path(__file__).resolve().parents[1]
    / "skills"
    / "cos"
    / "ay-chief-of-staff"
    / "scripts"
    / "cos_board.py"
)
SPEC = importlib.util.spec_from_file_location("cos_board", SCRIPT_PATH)
cos_board = importlib.util.module_from_spec(SPEC)
assert SPEC and SPEC.loader
SPEC.loader.exec_module(cos_board)

SAMPLE_CFG = {
    "wipCapPerWorld": 2,
    "staleDays": 14,
    "worlds": {
        "work": {
            "label": "Work",
            "ghUser": "work_user",
            "projects": {
                "alpha": {"repo": "work_user/alpha-hub", "aliases": ["alpha", "work-a"]},
            },
        },
        "personal": {
            "label": "Personal",
            "ghUser": "personal_user",
            "projects": {
                "beta": {"repo": "personal_user/beta-app", "aliases": ["beta", "bee"]},
            },
        },
    },
}


class CosBoardTests(unittest.TestCase):
    def test_resolve_project_handles_aliases_and_world_firewall(self):
        world, gh_user, proj_key, proj = cos_board.resolve_project(SAMPLE_CFG, "bee")
        self.assertEqual(world, "personal")
        self.assertEqual(gh_user, "personal_user")
        self.assertEqual(proj_key, "beta")
        self.assertEqual(proj["repo"], "personal_user/beta-app")

        with self.assertRaises(SystemExit):
            cos_board.resolve_project(SAMPLE_CFG, "bee", world_filter="work")

    def test_infer_status_priority_order(self):
        self.assertEqual(cos_board.infer_status(["cos:queued", "cos:in-progress"]), "in-progress")
        self.assertEqual(cos_board.infer_status(["cos:needs-review", "cos:blocked"]), "blocked")
        self.assertEqual(cos_board.infer_status(["ready-for-agent"]), "queued")
        self.assertEqual(cos_board.infer_status(["ready-for-human"]), "needs-review")
        self.assertEqual(cos_board.infer_status([]), "backlog")

    def test_render_markdown_and_html_flag_wip_and_stale(self):
        worlds_data = {
            "personal": {
                "label": "Personal",
                "cards": [
                    {
                        "project": "beta",
                        "number": 7,
                        "title": "Build voice intake",
                        "status": "in-progress",
                        "url": "https://github.com/personal_user/beta-app/issues/7",
                        "ageDays": 16,
                        "stale": True,
                    },
                    {
                        "project": "beta",
                        "number": 8,
                        "title": "Polish checkout",
                        "status": "needs-review",
                        "url": "https://github.com/personal_user/beta-app/issues/8",
                        "ageDays": 1,
                        "stale": False,
                    },
                    {
                        "project": "beta",
                        "number": 9,
                        "title": "Extra active card",
                        "status": "in-progress",
                        "url": "https://github.com/personal_user/beta-app/issues/9",
                        "ageDays": 0,
                        "stale": False,
                    },
                ],
            }
        }
        md = cos_board.render_markdown(worlds_data, wip_cap=2)
        self.assertIn("OVER WIP CAP 3/2", md)
        self.assertIn("STALE 16d", md)
        html_doc = cos_board.render_html(worlds_data, wip_cap=2)
        self.assertIn("Active WIP 3/2", html_doc)
        self.assertIn("STALE 16d", html_doc)

    def test_sync_issue_to_project_uses_scoped_user_and_option_id(self):
        calls = []
        orig_run_gh = cos_board.run_gh

        def fake_run_gh(args, gh_user):
            calls.append((gh_user, args))
            if args[:2] == ["project", "item-add"]:
                return '{"id": "PVTI_123"}'
            return ""

        cos_board.run_gh = fake_run_gh
        try:
            world_cfg = {
                "ghUser": "personal_user",
                "githubProject": {
                    "number": 4,
                    "id": "PVT_4",
                    "url": "https://github.com/users/personal_user/projects/4",
                    "statusFieldId": "PVTSSF_1",
                    "statusOptions": {"queued": "OPT_Q"},
                },
            }
            res = cos_board.sync_issue_to_project(
                world_cfg,
                "https://github.com/personal_user/beta-app/issues/9",
                "queued",
            )
            self.assertEqual(res["itemId"], "PVTI_123")
            self.assertEqual(res["column"], "queued")
            self.assertEqual(len(calls), 2)
            self.assertEqual(calls[0][0], "personal_user")
            self.assertEqual(calls[1][0], "personal_user")
            self.assertIn("OPT_Q", calls[1][1])
            self.assertIsNone(cos_board.sync_issue_to_project({"ghUser": "personal_user"}, "https://x", "queued"))
        finally:
            cos_board.run_gh = orig_run_gh


if __name__ == "__main__":
    unittest.main()
