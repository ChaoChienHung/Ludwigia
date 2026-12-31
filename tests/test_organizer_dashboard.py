import importlib.util
import tempfile
import unittest
from datetime import date
from pathlib import Path

ORGANIZER = Path(__file__).resolve().parent.parent / "data/Toolkit/resources/project-organizer"
spec = importlib.util.spec_from_file_location("organizer_dashboard", ORGANIZER / "tools/dashboard.py")
dashboard = importlib.util.module_from_spec(spec)
spec.loader.exec_module(dashboard)
TODAY = date(2026, 12, 31)


class TestOrganizerDashboard(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        (self.root / "goals").mkdir()

    def goal(self, path, status="active", start="2026-12-01", due="2027-01-31", after="[]", step="Write it", **files):
        folder = self.root / "goals" / path
        (folder / "facts").mkdir(parents=True)
        (folder / "goal.md").write_text(
            f'---\nid: {folder.name}\ntitle: "{folder.name.title()}" # note\nstatus: {status} # planned | active\n'
            f"start: {start}\ndue: {due}\ndepends_on: {after} # ids\n---\n\n## Next Step\n\n- [x] Old\n- [ ] {step}\n", encoding="utf-8")
        (folder / "UNKNOWN.md").write_text(files.get("unknown", ""), encoding="utf-8")
        (folder / "facts/index.md").write_text(files.get("facts", ""), encoding="utf-8")

    def work(self, todo="", review=""):
        (self.root / "TODO.md").write_text(todo, encoding="utf-8")
        (self.root / "REVIEW.md").write_text(review, encoding="utf-8")

    def part(self, title, only=None):
        return dashboard.render(self.root, TODAY, only).partition(f"## {title}\n")[2].partition("\n## ")[0]

    def test_shipped_template_runs_without_goals(self):
        out = dashboard.render(ORGANIZER, TODAY)
        self.assertIn("Nothing is ready", out)
        self.assertNotIn("Fix in the files", out)

    def test_nested_subgoals_and_what_is_ready(self):
        self.goal("app")
        self.goal("app/subgoals/api", due="2027-01-10")
        self.goal("app/subgoals/api/subgoals/login", due="2027-01-02")
        self.goal("app/subgoals/site", "planned", "2027-01-11", after="[api]")
        self.goal("late", due="2026-12-29")
        now, schedule = self.part("Do Now"), self.part("Schedule")
        self.assertLess(now.index("| Late "), now.index("| Login | Api |"))
        self.assertIn("2d overdue", now)
        self.assertNotIn("| App ", now)
        self.assertNotIn("| Site ", now)
        self.assertIn("| ↳ ↳ Login |", schedule)
        self.assertRegex(schedule, r"↳ Site .*`api`")
        self.assertNotIn("Late", dashboard.render(self.root, TODAY, "app"))

    def test_dates_and_paths_that_conflict(self):
        self.goal("app", facts="| Fact | Path | Supports |\n| --- | --- | --- |\n| A | `facts/gone.md` | x |\n| B | `facts/[id].md` | x |\n")
        self.goal("app/subgoals/api", due="2027-02-10")
        self.goal("app/subgoals/site", "planned", "2027-01-05", after="[api, nope]")
        fix = self.part("Fix in the files")
        for text in ("due after its parent `app`", "starts before `api` is due", "names `nope`", "`facts/gone.md`"):
            self.assertIn(text, fix)
        self.assertEqual(fix.count("facts/index.md"), 1)

    def test_questions_by_how_to_get_the_answer(self):
        self.goal("app", unknown=(
            "## Inbox\n\n- [ ] Odd loss curve\n\n"
            "## Needs research\n\n- [ ] U-001 What is TTL?\n  - Impact: Cache size\n\n"
            "## Needs clarification\n\n- [ ] U-002 Why Redis?\n  - Impact: Remove the cache\n  - Confirm with: Backend team\n  - Progress: Asked, waiting\n"
            "- [x] U-003 Old?\n  - Confirm with: Nobody\n- [ ] U-004 Later?\n  - Confirm with: Ann\n  - Progress: Deferred until 2027-02-01\n"
            "- [ ] U-005 Due?\n  - Confirm with: Bo\n  - Progress: Deferred until 2026-12-31\n"))
        self.assertIn("| Why Redis? | app U-002 | Backend team | Remove the cache | Asked, waiting |", self.part("Needs clarification"))
        self.assertIn("| What is TTL? | app U-001 | Cache size | — |", self.part("Needs research"))
        self.assertIn("Due?", self.part("Needs clarification"))
        out = dashboard.render(self.root, TODAY)
        for text in ("Odd loss", "Old?", "Later?", "Needs validation", "Fix in the files"):
            self.assertNotIn(text, out)

    def test_answered_questions_wait_for_the_agent(self):
        self.goal("app", unknown="## 待釐清\n\n- [ ] U-001 誰核准？\n  - 確認對象：園長\n  - 回答：園長核准\n")
        self.assertIn("| 誰核准？ | app U-001 | 園長核准 |", self.part("Answered, not yet settled"))
        self.assertNotIn("Needs clarification", dashboard.render(self.root, TODAY))

    def test_chinese_unknown_file(self):
        self.goal("app", unknown="## 待釐清\n\n- [ ] U-001 為什麼用 Redis？\n  - 影響：快取層\n  - 確認對象：後端組\n\n## 待驗證\n\n- [ ] U-002 會更快嗎？\n  - 進度：暫緩到 2027-02-01\n")
        self.assertIn("| 為什麼用 Redis？ | app U-001 | 後端組 | 快取層 | — |", self.part("Needs clarification"))
        self.assertNotIn("會更快嗎", dashboard.render(self.root, TODAY))

    def test_questions_that_an_agent_cannot_track(self):
        self.goal("app", unknown="## Needs clarification\n\n- [ ] U-001 A?\n  - Confirm with: [Who?]\n\n## Needs validation\n\n- [ ] U-001 B?\n- [ ] C?\n")
        fix = self.part("Fix in the files")
        for text in ('"A?" does not say who', "`U-001` is used twice", '"C?" has no ID'):
            self.assertIn(text, fix)

    def test_both_unknown_templates_use_headings_the_tool_reads(self):
        for path in ("unknown/UNKNOWN.md", "unknown/zh-Hant/UNKNOWN.md", "project-organizer/goals/goal-template/UNKNOWN.md"):
            text = (ORGANIZER.parent / path).read_text(encoding="utf-8")
            for titles in (dashboard.RESEARCH, dashboard.CLARIFY, dashboard.VALIDATE):
                self.assertTrue(dashboard.section(text, *titles).strip(), f"{path}: {titles}")
            for labels in (dashboard.IMPACT, dashboard.CONFIRM):
                self.assertRegex(text, rf"  - (?:{'|'.join(labels)})[:：]")

    def test_tasks_and_reviews(self):
        self.goal("app", step="[x]")
        self.goal("site", step="[x]")
        self.work("## Agent-friendly\n\n- [ ] T-001 P2 Later\n  - **Goal:** app\n- [ ] T-002 P1 Sooner\n  - **Goal:** `app`\n  - **Deliverables:**\n    - [ ] A page\n\n"
                  "## Author-driven\n\n- [ ] T-003 Colour\n  - **Goal:** app\n  - **Decision needed:** Green or blue\n- [ ] T-009 Name\n\n## Discussion\n\n- [ ] Someday\n",
                  "## 等待確認\n\n- [ ] T-004 Map\n  - **目標：** app\n  - **請確認：** 比例\n- [x] T-005 Old\n- [ ] T-006 選字型\n  - **目標：** site\n  - **意見：** 再大一點\n")
        now = self.part("Do Now")
        self.assertIn("| Sooner |", now)
        self.assertIn("| 選字型 |", now)
        self.assertIn("| Map | app T-004 | 比例 |", self.part("Waiting for your review"))
        self.assertNotIn("選字型", self.part("Waiting for your review"))
        self.assertIn("**Colour** (app T-003): Green or blue", self.part("Needs a decision"))
        self.assertIn("**Name** (T-009)", self.part("Needs a decision"))
        self.assertNotIn("Name", dashboard.render(self.root, TODAY, "app"))
        self.assertNotIn("Colour", dashboard.render(self.root, TODAY, "site"))
        self.assertNotIn("Someday", dashboard.render(self.root, TODAY))
        self.assertNotIn("Fix in the files", dashboard.render(self.root, TODAY))

    def test_tasks_that_do_not_line_up(self):
        self.goal("app")
        (self.root / "goals/app/TODO.md").write_text("", encoding="utf-8")
        self.work("## Agent-friendly\n\n- [ ] T-001 A\n  - **Goal:** gone\n- [ ] T-001 B\n- [ ] C\n")
        fix = self.part("Fix in the files")
        for text in ("names the goal `gone`", "`T-001` is used twice", '"C" has no ID', "`TODO.md` next to it is not read"):
            self.assertIn(text, fix)
        self.work("## Agent-friendly\n\n- [ ] A\n- [ ] B\n")
        self.assertNotIn("has no ID", dashboard.render(self.root, TODAY))

    def test_tasks_are_read_next_to_the_organizer_folder(self):
        folder = self.root / "project-organizer"
        (folder / "goals").mkdir(parents=True)
        self.work("## Agent-friendly\n\n- [ ] T-001 Outside\n")
        self.assertIn("Next task without a goal: Outside", dashboard.render(folder, TODAY))

    def test_task_templates_use_headings_the_tool_reads(self):
        for name, titles in (("todo", (dashboard.AGENT, dashboard.AUTHOR)), ("review", (dashboard.AWAITING,))):
            text = (ORGANIZER.parent / f"project-{name}-template.md").read_text(encoding="utf-8")
            self.assertIn("  - **Goal:** ", text)
            for heading in titles:
                self.assertIn("**Deliverables:**" if heading != dashboard.AUTHOR else "**Decision needed:**", dashboard.section(text, *heading))

    def test_closed_parent_hides_subgoals_and_finished_subgoals_ask(self):
        self.goal("old", "dropped")
        self.goal("old/subgoals/left")
        self.goal("app")
        self.goal("app/subgoals/api", "done")
        out = dashboard.render(self.root, TODAY)
        self.assertNotIn("Left", out)
        self.assertIn("**App**: every subgoal is finished", out)

    def test_write_replaces_only_its_own_file(self):
        self.goal("app")
        path = dashboard.write(self.root, dashboard.render(self.root, TODAY))
        dashboard.write(self.root, "new\n")
        self.assertEqual(path.read_text(encoding="utf-8"), dashboard.GENERATED + "\n\nnew\n")
        path.write_text("# Mine\n", encoding="utf-8")
        with self.assertRaises(SystemExit):
            dashboard.write(self.root, "new\n")
        self.assertEqual(path.read_text(encoding="utf-8"), "# Mine\n")


if __name__ == "__main__":
    unittest.main()
