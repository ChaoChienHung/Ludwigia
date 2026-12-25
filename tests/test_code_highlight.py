"""Toolkit's code view must show every source file unchanged, line by line."""
import json
from pathlib import Path
import subprocess
import unittest

ROOT = Path(__file__).resolve().parents[1]
NOT_CODE = {".md", ".png", ".docx"}


class TestCodeHighlight(unittest.TestCase):
    def test_toolkit_files_keep_their_text(self):
        data = json.loads((ROOT / "data/Toolkit/toolkit.json").read_text(encoding="utf-8"))
        paths = set()
        for item in data["items"]:
            for entry in item.get("files") or [Path(item["source"]).name]:
                rel = entry["path"] if isinstance(entry, dict) else entry
                path = ROOT / rel if rel.startswith(("skills/", "data/")) else (ROOT / item["source"]).parent / rel
                if path.suffix not in NOT_CODE:
                    paths.add(str(path))
        self.assertTrue(paths)
        result = subprocess.run(["node", str(ROOT / "tests/js/code_highlight.cjs"), *sorted(paths)],
                                capture_output=True, text=True)
        self.assertEqual(result.returncode, 0, result.stderr)


if __name__ == "__main__":
    unittest.main()
