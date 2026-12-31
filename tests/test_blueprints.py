"""Blueprints follow the DESCRIPTION.md template, every feature and boundary has a case, and implementations pass theirs."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import re
import subprocess
import sys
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
                cases = re.findall(r"^### (C\d+) — .* \(([^()]+)\)$", body, re.M)
                covered = {ref for _, refs in cases for ref in refs.split(", ")}
                self.assertEqual(covered, defined, "cases and feature / boundary IDs must match")
                ids = [case for case, _ in cases]
                self.assertEqual(ids, [f"C{n:02d}" for n in range(1, len(ids) + 1)])
                self.assertIn(f"](" + f"{folder.name}/DESCRIPTION.md)", (ROOT / "blueprints/README.md").read_text(encoding="utf-8"))

    def test_skills_and_blueprints_are_written_in_english(self):
        # Text that must stay in another language goes in code formatting.
        chinese = re.compile(r"[\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]")
        for folder in ("skills", "blueprints"):
            for path in (ROOT / folder).rglob("*.md"):
                with self.subTest(file=str(path.relative_to(ROOT))):
                    prose = re.sub(r"`[^`\n]*`", "", FENCE.sub("", path.read_text(encoding="utf-8")))
                    self.assertEqual([line for line in prose.splitlines() if chinese.search(line)], [])

    def test_shared_code_is_identical(self):
        # Blueprints that share code each carry their own copy, so any folder works alone.
        shared = {"python": ("search_text.py", "bm25_search.py", "auth_core.py", "auth_http.py", "aes_gcm.py", "core_cases.py"),
                  "typescript": ("page.ts", "page.css")}
        for language, names in shared.items():
            for name in names:
                copies = [p.read_bytes() for p in (ROOT / "blueprints").glob(f"*/implementations/{language}/{name}")]
                self.assertGreater(len(copies), 1, name)
                self.assertEqual(len(set(copies)), 1, f"copy {name} to every blueprint that has it")

    def test_implementations_pass_their_cases(self):
        runs = [([sys.executable, "-B", "-m", "unittest", p.stem], p.parent)
                for p in (ROOT / "blueprints").glob("*/implementations/python/test_cases.py")]
        flag = "--experimental-strip-types"
        if subprocess.run(["node", flag, "-e", "0"], capture_output=True).returncode == 0:
            runs += [(["node", flag, "--no-warnings", "--test", p.name], p.parent)
                     for p in (ROOT / "blueprints").glob("*/implementations/typescript/*.test.ts")]
        else:
            print("TypeScript blueprint cases skipped: they need Node 22.6 or later", file=sys.stderr)
        self.assertTrue(runs)
        run = lambda job: subprocess.run(job[0], cwd=job[1], capture_output=True, text=True, encoding="utf-8")
        with ThreadPoolExecutor() as pool:
            for (_, folder), result in zip(runs, pool.map(run, runs)):
                with self.subTest(folder=str(folder.relative_to(ROOT))):
                    self.assertEqual(result.returncode, 0, result.stdout[-3000:] + result.stderr[-3000:])


if __name__ == "__main__":
    unittest.main()
