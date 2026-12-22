"""The Toolkit's experiment-app starter must work exactly as downloaded."""
import json
import os
import shutil
import subprocess
import sys
import tempfile
import unittest

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))


class TestExperimentAppTemplate(unittest.TestCase):

    @classmethod
    def setUpClass(cls):
        with open(os.path.join(REPO_ROOT, "data", "Toolkit", "toolkit.json"), encoding="utf-8") as f:
            cls.item = next(i for i in json.load(f)["items"] if i["id"] == "experiment-app-template")
        cls.source = os.path.join(REPO_ROOT, os.path.dirname(cls.item["source"]))
        cls.temp = tempfile.TemporaryDirectory()
        cls.addClassCleanup(cls.temp.cleanup)
        for entry in cls.item["files"]:
            base = REPO_ROOT if entry["path"].startswith("data/") else cls.source
            target = os.path.join(cls.temp.name, entry["label"])
            os.makedirs(os.path.dirname(target), exist_ok=True)
            shutil.copy(os.path.join(base, entry["path"]), target)

    def run_py(self, cwd, *args):
        result = subprocess.run([sys.executable, *args], cwd=os.path.join(self.temp.name, cwd), capture_output=True, text=True)
        self.assertEqual(result.returncode, 0, result.stderr)
        return result.stdout

    def test_every_file_is_listed(self):
        actual = {os.path.relpath(os.path.join(d, n), self.source) for d, _, names in os.walk(self.source)
                  if "__pycache__" not in d for n in names if n != ".DS_Store"}
        self.assertEqual(actual, {e["path"] for e in self.item["files"] if not e["path"].startswith("data/")})

    def test_bundled_tests_pass(self):
        self.run_py(".", "-m", "unittest", "discover", "-s", "app/tests")
        self.run_py(".", "-m", "unittest", "discover", "-s", "experiments/tests")

    def test_readme_walkthrough(self):
        self.assertEqual(json.loads(self.run_py(".", "app/cli.py", "recommend", "app/example-request.json"))[0]["id"], "novel")
        self.run_py("experiments", "run.py", "recommend", "app", "example")
        self.run_py("experiments", "run.py", "recommend", "by-category", "example")
        self.run_py("experiments", "run.py", "recommend", "by-category", "example", "--output", "recall")
        table = self.run_py("experiments", "evaluate.py", "example", "recommend/app", "recommend/by-category", "recommend/by-category@recall", "--k", "1")
        self.assertIn("| recommend/by-category | 3/4 | 3/4 | 0.88 | 2/2 | 1/2 | +2 / -1, p=1.000 |", table)
        self.assertIn("| recommend/by-category@recall | 2/4 | 2/4 |", table)


if __name__ == "__main__":
    unittest.main()
