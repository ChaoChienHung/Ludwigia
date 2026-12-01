"""Docs file names carry their category as a suffix (see docs/README.md, 維護方式)."""

from pathlib import Path
import unittest


DOCS = Path(__file__).resolve().parents[1] / "docs"
SUFFIX_BY_FOLDER = {
    "specs": "-spec.md",
    "rules": "-rules.md",
    "workflows": "-workflow.md",
    "guide": "-guide.md",
    "templates": "-templates.md",
}


class TestDocNaming(unittest.TestCase):
    def test_category_suffixes(self):
        for folder, suffix in SUFFIX_BY_FOLDER.items():
            for path in (DOCS / folder).rglob("*.md"):
                if path.name == "README.md":
                    continue
                with self.subTest(path=str(path.relative_to(DOCS))):
                    self.assertTrue(path.name.endswith(suffix), f"{path.name} should end with {suffix}")

    def test_design_names(self):
        for path in (DOCS / "design").rglob("*.md"):
            if path.name == "README.md":
                continue
            with self.subTest(path=str(path.relative_to(DOCS))):
                self.assertTrue(
                    path.name.endswith("-design.md") or path.name.startswith("design-"),
                    f"{path.name} should end with -design.md (topic docs) or start with design- (cross-topic docs)",
                )


if __name__ == "__main__":
    unittest.main()
