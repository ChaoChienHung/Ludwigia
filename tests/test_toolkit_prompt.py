"""Every skill, template and blueprint can be copied as one usable prompt."""
import json
from pathlib import Path
import subprocess
import unittest

ROOT = Path(__file__).resolve().parents[1]
LANGS = ("en", "zh-Hant", "zh-Hans")
MAX_CHARS = 120_000


class TestToolkitPrompt(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        data = json.loads((ROOT / "data/Toolkit/toolkit.json").read_text(encoding="utf-8"))
        cls.cases = []
        for item in data["items"]:
            if item["kind"] not in {"skill", "template", "blueprint"}:
                continue
            files = []
            for f in item.get("files") or [Path(item["source"]).name]:
                rel = f if isinstance(f, str) else f["path"]
                source = ROOT / rel if rel.startswith(("skills/", "data/")) else ROOT / Path(item["source"]).parent / rel
                files.append({"path": f"{item['id']}/{rel}", "source": str(source)})
            cls.cases += [{"id": item["id"], "kind": item["kind"], "name": item["title"][lang], "lang": lang, "files": files} for lang in LANGS]
        out = subprocess.run(["node", str(ROOT / "tests/js/toolkit_prompt.cjs")], input=json.dumps(cls.cases),
                             capture_output=True, text=True, encoding="utf-8", check=True)
        cls.results = json.loads(out.stdout)

    def test_each_file_is_included_or_named(self):
        for case, result in zip(self.cases, self.results):
            with self.subTest(item=case["id"], lang=case["lang"]):
                text, omitted = result["text"], result["omitted"]
                self.assertIn(case["name"], text.split("\n", 1)[0])
                files = case["files"]
                if case["kind"] == "blueprint":
                    files = [f for f in files if f["path"].endswith("/DESCRIPTION.md")]
                    self.assertEqual(text.count("<file path="), 1)
                for f in files:
                    if f["path"] in omitted:
                        self.assertIn(f"- {f['path']}\n", text)
                    else:
                        body = Path(f["source"]).read_text(encoding="utf-8").rstrip()
                        self.assertIn(f'<file path="{f["path"]}">\n{body}\n</file>', text)
                self.assertLess(len(text), MAX_CHARS + 5_000)

    def test_the_main_file_is_never_left_out(self):
        for case, result in zip(self.cases, self.results):
            self.assertNotIn(case["files"][0]["path"], result["omitted"], case["id"])

    def test_three_languages_differ(self):
        for i in range(0, len(self.results), len(LANGS)):
            firsts = {r["text"].split("\n\n", 2)[1] for r in self.results[i:i + len(LANGS)]}
            self.assertEqual(len(firsts), len(LANGS), self.cases[i]["id"])


if __name__ == "__main__":
    unittest.main()
