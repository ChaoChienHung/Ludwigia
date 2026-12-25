"""Blueprints follow the DESCRIPTION.md template, and every feature and boundary has a case."""
from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]
TEMPLATE = ROOT / "data/Toolkit/resources/description-template.md"
FENCE = re.compile(r"^(`{3,}).*?^\1\s*$", re.DOTALL | re.MULTILINE)


class TestBlueprints(unittest.TestCase):
    def test_descriptions(self):
        required = re.findall(r"^#{2,3} ([A-Z][^\[\n]*)$", FENCE.sub("", TEMPLATE.read_text(encoding="utf-8")), re.M)
        folders = [p for p in (ROOT / "blueprints").iterdir() if p.is_dir()]
        self.assertTrue(folders)
        for folder in folders:
            with self.subTest(blueprint=folder.name):
                text = (folder / "DESCRIPTION.md").read_text(encoding="utf-8")
                self.assertRegex(text, rf"(?m)^id: {re.escape(folder.name)}$")
                body = FENCE.sub("", text)
                headings = re.findall(r"^#{2,3} (.+)$", body, re.M)
                for title in required:
                    if not title.startswith("C01"):
                        self.assertTrue(any(title in h for h in headings), f"missing section: {title}")
                defined = set(re.findall(r"^\| ([MO]\d+) \|", body, re.M)) | set(re.findall(r"^- \*\*(S\d+) —", body, re.M))
                cases = re.findall(r"^### (C\d+) — .*（(.+)）$", body, re.M)
                covered = {ref for _, refs in cases for ref in refs.split("、")}
                self.assertEqual(covered, defined, "cases and feature / boundary IDs must match")
                ids = [case for case, _ in cases]
                self.assertEqual(ids, [f"C{n:02d}" for n in range(1, len(ids) + 1)])
                self.assertIn(f"](" + f"{folder.name}/DESCRIPTION.md)", (ROOT / "blueprints/README.md").read_text(encoding="utf-8"))


if __name__ == "__main__":
    unittest.main()
