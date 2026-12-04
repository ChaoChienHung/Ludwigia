"""Exercise every folder bundle as a real ZIP, including bytes and paths."""
import json
from pathlib import Path
import subprocess
import tempfile
import unittest
import zipfile

ROOT = Path(__file__).resolve().parents[1]


class TestToolkitArchive(unittest.TestCase):
    def test_folder_bundles_round_trip(self):
        data = json.loads((ROOT / "data/Toolkit/toolkit.json").read_text(encoding="utf-8"))
        with tempfile.TemporaryDirectory() as tmp:
            manifest = Path(tmp) / "manifest.json"
            output = Path(tmp) / "bundle.zip"
            for item in data["items"]:
                files = item.get("files", [])
                label = lambda f: f if isinstance(f, str) else f.get("label", f["path"])
                if len(files) <= 1 or all(isinstance(f, dict) and f.get("lang") for f in files) or not any("/" in label(f) for f in files):
                    continue
                folder = item.get("root_folder", Path(item["source"]).parent.name)
                entries = []
                for f in files:
                    rel = f if isinstance(f, str) else f["path"]
                    source = ROOT / rel if rel.startswith(("skills/", "data/")) else ROOT / Path(item["source"]).parent / rel
                    entries.append({"path": f"{folder}/{label(f)}", "source": str(source)})
                with self.subTest(item=item["id"]):
                    manifest.write_text(json.dumps(entries), encoding="utf-8")
                    subprocess.run(["node", str(ROOT / "tests/js/toolkit_archive.cjs"), str(manifest), str(output)], check=True)
                    with zipfile.ZipFile(output) as z:
                        self.assertEqual(z.testzip(), None)
                        self.assertCountEqual(z.namelist(), [entry["path"] for entry in entries])
                        for entry in entries:
                            self.assertEqual(z.read(entry["path"]), Path(entry["source"]).read_bytes())
