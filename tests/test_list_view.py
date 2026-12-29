"""Paging and text matching shared by the section landings and the Toolkit."""
from pathlib import Path
import subprocess
import unittest

ROOT = Path(__file__).resolve().parents[1]


class TestListView(unittest.TestCase):
    def test_paging_and_matching(self):
        result = subprocess.run(["node", str(ROOT / "tests/js/list_view.cjs")], capture_output=True, text=True)
        self.assertEqual(result.returncode, 0, result.stderr)

    def test_loaded_before_its_users(self):
        for page, user in {
            "labs/toolkit/index.html": "toolkit.js",
            "notes/index.html": "section-landing.js",
            "writing/index.html": "section-landing.js",
            "canvas/index.html": "section-landing.js",
        }.items():
            with self.subTest(page=page):
                html = (ROOT / page).read_text(encoding="utf-8")
                self.assertIn("assets/js/list-view.js", html)
                self.assertLess(html.index("assets/js/list-view.js"), html.index(f"assets/js/{user}"))


if __name__ == "__main__":
    unittest.main()
