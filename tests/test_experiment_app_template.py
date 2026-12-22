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
        self.run_py(".", "-m", "unittest", "discover", "-s", "experiments", "-t", "experiments")

    def test_readme_walkthrough_and_adoption(self):
        request = ("app/cli.py", "Recommend", "app/example-request.json")
        self.assertEqual(json.loads(self.run_py(".", *request))[0]["id"], "novel")
        self.run_py("experiments", "-m", "Ranking.Affinity.baseline.train", "--run", "example")
        self.run_py("experiments", "-m", "Pipeline.run", "Recommend", "app", "example")
        self.run_py("experiments", "-m", "Pipeline.run", "Recommend", "popular-affinity", "example")
        runs = "Pipeline/Recommend/{}/runs/{}"
        table = self.run_py("experiments", "-m", "core.compare", "example", runs.format("app", "main"), runs.format("popular-affinity", "main"))
        self.assertIn("| 1.000 | 1.000 | 4/4 | 2/2 | 2/2 | +2 / -0, p=0.500 |", table)

        # Adopt the candidate the way README.md describes; the app must then behave like it.
        root, use = self.temp.name, os.path.join("Ranking", "Affinity", "baseline")
        variant, node = os.path.join(root, "experiments", use), os.path.join(root, "app", "Recommend", "pipeline", "nodes", use)
        os.makedirs(node)
        for name in ("node.py", "model.py"):
            shutil.copy(os.path.join(variant, name), node)
        shutil.copytree(os.path.join(variant, "runs", "example", "checkpoints"), os.path.join(root, "app", "Recommend", "pipeline", "models", use, "example"))
        shutil.copy(os.path.join(root, "experiments", "Pipeline", "Recommend", "popular-affinity", "pipeline.json"), os.path.join(root, "app", "Recommend", "pipeline", "pipeline.json"))
        self.assertEqual(json.loads(self.run_py(".", *request))[0]["id"], "stove")
        self.run_py("experiments", "-m", "Pipeline.run", "Recommend", "app", "example", "--run", "adopted")
        table = self.run_py("experiments", "-m", "core.compare", "example", runs.format("popular-affinity", "main"), runs.format("app", "adopted"))
        self.assertIn("+0 / -0", table)


if __name__ == "__main__":
    unittest.main()
