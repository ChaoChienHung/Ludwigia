"""Repo-wide hygiene guards for a public repository.

- Local secret files stay ignored (AGENTS.md: `secret.txt` must stay in `.gitignore`).
- Tracked docs never link to `file://` paths: they leak the author's machine
  layout and do not resolve for anyone else; use repo-relative links instead.
"""

from pathlib import Path
import subprocess
import unittest


REPO_ROOT = Path(__file__).resolve().parents[1]
SECRET_FILES = ("secret.txt", ".env")


def _git(*args):
    return subprocess.run(
        ["git", "-C", str(REPO_ROOT), *args], capture_output=True, text=True
    )


class TestRepoHygiene(unittest.TestCase):
    def setUp(self):
        if _git("rev-parse", "--git-dir").returncode != 0:
            self.skipTest("not a git checkout")

    def test_secret_files_are_ignored(self):
        for name in SECRET_FILES:
            with self.subTest(file=name):
                self.assertEqual(
                    _git("check-ignore", "-q", "--no-index", name).returncode,
                    0,
                    f"{name} must be listed in .gitignore",
                )

    def test_no_file_scheme_links_in_tracked_text(self):
        tracked = _git("ls-files", "-z", "*.md", "*.html").stdout.split("\0")
        offenders = []
        for rel in filter(None, tracked):
            path = REPO_ROOT / rel
            if path.is_file() and "file:///" in path.read_text(encoding="utf-8", errors="ignore"):
                offenders.append(rel)
        self.assertEqual(offenders, [], "Replace file:// links with repo-relative links")


if __name__ == "__main__":
    unittest.main()
