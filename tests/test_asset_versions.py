"""`?v=` cache-busting stamps are content hashes of the files they point at.

Hand-typed date stamps were shared by many files and copied into 100+ generated pages,
so they were never bumped and browsers kept old runtime code (tools/asset_versions.py).
"""

import os
import tempfile
import unittest
from pathlib import Path

from tools import asset_versions as av

REPO_ROOT = Path(__file__).resolve().parents[1]


class TestStampText(unittest.TestCase):
    def test_rewrites_local_refs_and_leaves_the_rest(self):
        page = REPO_ROOT / "pages" / "settings.html"
        js_hash = av.file_hash(str(REPO_ROOT / "core" / "site" / "01-bootstrap.js"))
        text = (
            '<script src="../core/site/01-bootstrap.js?v=2026-01-01-1"></script>'
            '<link href="https://cdn.example.com/x.css?v=9">'
            '<script src="../core/missing.js?v=1"></script>'
            '<script src="../core/i18n.js"></script>'
        )
        out = av.stamp_text(text, str(page))
        self.assertIn(f'01-bootstrap.js?v={js_hash}"', out)
        self.assertIn("x.css?v=9", out)          # external: untouched
        self.assertIn("missing.js?v=1", out)     # unresolvable: untouched
        self.assertIn('i18n.js"', out)           # no stamp: not added

    def test_repo_prefix_resolves_to_the_repo_root(self):
        partial = REPO_ROOT / "pages" / "_shared" / "runtime.html"
        out = av.stamp_text('<script src="{{REPO_PREFIX}}core/site/06-theme.js?v=old"></script>', str(partial))
        self.assertIn(f"06-theme.js?v={av.file_hash(str(REPO_ROOT / 'core' / 'site' / '06-theme.js'))}", out)

    def test_css_imports_are_stamped(self):
        with tempfile.TemporaryDirectory() as tmp:
            Path(tmp, "a.css").write_text("body{}", encoding="utf-8")
            css = Path(tmp, "index.css")
            out = av.stamp_text('@import url("./a.css?v=old");', str(css))
            self.assertIn(f'a.css?v={av.file_hash(os.path.join(tmp, "a.css"))}"', out)


class TestRepoStamps(unittest.TestCase):
    def test_every_stamp_matches_its_file(self):
        stale = av.run(check=True)
        self.assertEqual(stale, [], "run `python3 cli.py stamp-assets`")


if __name__ == "__main__":
    unittest.main()
