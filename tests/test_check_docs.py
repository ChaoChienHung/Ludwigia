"""Runs tools/check_docs.py (links, template leftovers, AGENTS/HANDOFF size, TODO nesting)."""

from pathlib import Path
import io
import sys
import unittest
from contextlib import redirect_stdout

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
import check_docs  # noqa: E402


class TestCheckDocs(unittest.TestCase):
    def test_self_test(self):
        with redirect_stdout(io.StringIO()):
            self.assertEqual(check_docs.self_test(), 0)

    def test_repo_docs_are_clean(self):
        root, errors = check_docs.run(Path(__file__).resolve().parents[1])
        report = "\n".join(f"{p.relative_to(root)}:{n}: {m}" for p, n, m in errors)
        self.assertEqual(errors, [], "python3 tools/check_docs.py reports:\n" + report)

    def test_blueprint_copy_matches_tool(self):
        # The blueprint is what other repos download; tools/ is the copy this repo runs.
        root = Path(__file__).resolve().parents[1]
        self.assertEqual((root / "blueprints/docs-checker/implementations/python/check_docs.py").read_bytes(),
                         (root / "tools/check_docs.py").read_bytes(),
                         "copy tools/check_docs.py to blueprints/docs-checker/implementations/python/check_docs.py")


if __name__ == "__main__":
    unittest.main()
