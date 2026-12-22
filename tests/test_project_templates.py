"""The Toolkit's experiments and app starters must work as downloaded, alone and side by side."""
import json
import os
import shutil
import subprocess
import sys
import tempfile
import unittest

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
with open(os.path.join(REPO_ROOT, "data", "Toolkit", "toolkit.json"), encoding="utf-8") as f:
    ITEMS = {i["root_folder"]: i for i in json.load(f)["items"] if i["id"] in ("experiments-template", "app-template")}
RUN = "Pipeline/Feature/{}/runs/{}"


class TestProjectTemplates(unittest.TestCase):

    def unpack(self, *folders):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        for folder in folders:
            source = os.path.join(REPO_ROOT, os.path.dirname(ITEMS[folder]["source"]))
            for entry in ITEMS[folder]["files"]:
                target = os.path.join(temp.name, folder, entry["label"])
                os.makedirs(os.path.dirname(target), exist_ok=True)
                shutil.copy(os.path.join(REPO_ROOT if entry["path"].startswith("data/") else source, entry["path"]), target)
        return temp.name

    def run_py(self, cwd, *args, code=0):
        result = subprocess.run([sys.executable, *args], cwd=cwd, capture_output=True, text=True)
        self.assertEqual(result.returncode, code, result.stderr)
        return result.stdout + result.stderr

    def test_every_file_is_listed(self):
        for folder, item in ITEMS.items():
            source = os.path.join(REPO_ROOT, os.path.dirname(item["source"]))
            actual = {os.path.relpath(os.path.join(d, n), source) for d, _, names in os.walk(source)
                      if "__pycache__" not in d for n in names if n != ".DS_Store"}
            own = os.path.dirname(item["source"]) + "/"  # paths starting with data/ are relative to the repository
            listed = {e["path"].removeprefix(own) for e in item["files"]
                      if e["path"].startswith(own) or not e["path"].startswith("data/")}
            self.assertEqual(actual, listed, folder)

    def test_app_alone(self):
        app = os.path.join(self.unpack("app"), "app")
        self.run_py(app, "-m", "unittest", "discover", "-s", "tests")
        self.assertEqual(json.loads(self.run_py(app, "cli.py", "Feature", "example-request.json")), "hi")

    def test_experiments_alone(self):
        folder = os.path.join(self.unpack("experiments"), "experiments")
        self.run_py(folder, "-m", "unittest", "discover", "-s", ".", "-t", ".")
        self.run_py(folder, "-m", "ModuleB.Family.baseline.train", "--run", "example")
        for candidate in ("baseline", "candidate"):
            self.run_py(folder, "-m", "Pipeline.run", "Feature", candidate, "example")
        table = self.run_py(folder, "-m", "core.compare", "example", RUN.format("baseline", "main"), RUN.format("candidate", "main"))
        self.assertIn("| 1.000 | 4/4 | 2/2 | 2/2 | +2 / -0, p=0.500 |", table)
        self.assertIn("no app/ folder", self.run_py(folder, "-m", "Pipeline.run", "Feature", "app", "example", code=1))

    def test_side_by_side_adoption(self):
        root = self.unpack("experiments", "app")
        lab, app = os.path.join(root, "experiments"), os.path.join(root, "app")
        # The app's runner is used, so the bundled copy can go, as README.md says.
        os.remove(os.path.join(lab, "Pipeline", "core", "runner.py"))
        self.run_py(lab, "-m", "unittest", "discover", "-s", ".", "-t", ".")
        self.run_py(lab, "-m", "ModuleB.Family.baseline.train", "--run", "example")
        for candidate in ("app", "candidate"):
            self.run_py(lab, "-m", "Pipeline.run", "Feature", candidate, "example")

        use, pipeline = os.path.join("ModuleB", "Family", "baseline"), os.path.join(app, "Feature")
        os.makedirs(os.path.join(pipeline, "nodes", "ModuleB"))
        for name in ("node.py", "model.py"):
            shutil.copy(os.path.join(lab, use, name), os.path.join(pipeline, "nodes", "ModuleB"))
        os.makedirs(os.path.join(pipeline, "nodes", "ModuleC"))
        shutil.copy(os.path.join(lab, "ModuleC", "Family", "baseline", "node.py"), os.path.join(pipeline, "nodes", "ModuleC"))
        shutil.copytree(os.path.join(lab, use, "runs", "example", "checkpoints"), os.path.join(app, "models", "example"))
        with open(os.path.join(lab, "Pipeline", "Feature", "candidate", "pipeline.json"), encoding="utf-8") as f:
            adopted = f.read().replace("/Family/baseline", "")
        with open(os.path.join(pipeline, "pipeline.json"), "w", encoding="utf-8") as f:
            f.write(adopted)
        self.assertEqual(json.loads(self.run_py(app, "cli.py", "Feature", "example-request.json")), "hello")
        self.run_py(lab, "-m", "Pipeline.run", "Feature", "app", "example", "--run", "adopted")
        table = self.run_py(lab, "-m", "core.compare", "example", RUN.format("candidate", "main"), RUN.format("app", "adopted"))
        self.assertIn("+0 / -0", table)

    def test_gitignore_keeps_results_and_drops_weights(self):
        root = self.unpack("experiments", "app")
        subprocess.run(["git", "init", "-q", root], check=True)
        def ignored(path):
            return subprocess.run(["git", "check-ignore", "-q", path], cwd=root).returncode == 0
        run = "experiments/ModuleB/Family/baseline/runs/r/"
        weights = "app/models/r/"
        for path in (run + "checkpoints/best.json", run + "train/log", "experiments/cache/x", "experiments/data/mine/test.json", weights + "best.pt"):
            self.assertTrue(ignored(path), path)
        for path in (run + "settings.json", run + "validation/s/metrics.json", "experiments/data/example/test.json",
                     "experiments/core/data.py", weights + "release.json", "app/models/README.md"):
            self.assertFalse(ignored(path), path)


if __name__ == "__main__":
    unittest.main()
