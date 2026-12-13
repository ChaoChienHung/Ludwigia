"""Contract for the Portals registry (data/Portals/portals.json).

Portals reads this file at runtime, so a broken entry would silently drop a portal
instead of failing the build. Destinations are either in-repo realms (relative to
portals/index.html) or another repo's deployed site (absolute https URL).
"""

import json
import re
import unittest
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
REGISTRY = REPO_ROOT / "data" / "Portals" / "portals.json"
LANGS = {"en", "zh-Hant", "zh-Hans"}
SHAPES = {"organic-oval", "celestial-circle", "water-oval", "crystal-geode", "spore-dome", "lunar-arch"}
AUDIO = {"wood", "astral", "water", "crystal", "spore", "moon"}
SHORTCUT_ICONS = {"sprout", "globe"}


class PortalsRegistryTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = json.loads(REGISTRY.read_text(encoding="utf-8"))
        cls.portals = cls.data["portals"]

    def assertLocalized(self, value, where):
        self.assertIsInstance(value, dict, where)
        self.assertEqual(set(value), LANGS, where)
        self.assertTrue(all(isinstance(v, str) and v.strip() for v in value.values()), where)

    def test_entries_are_complete_and_unique(self):
        self.assertEqual(self.data.get("version"), 1)
        ids = [p["id"] for p in self.portals]
        self.assertEqual(len(ids), len(set(ids)))
        for p in self.portals:
            self.assertLocalized(p["name"], p["id"])
            self.assertIn(p["shape"], SHAPES, p["id"])
            self.assertIn(p["audioPreset"], AUDIO, p["id"])
            self.assertTrue(0 <= p["x"] <= 3400, p["id"])
            self.assertTrue(0 <= p["yPercent"] <= 100, p["id"])
            self.assertEqual(len(p["colors"]["vortexGradient"]), 4, p["id"])

    def test_destinations_resolve(self):
        for p in self.portals:
            target = p.get("targetUrl")
            if not target:
                self.assertNotIn("shortcut", p, f"{p['id']}: a sealed portal cannot have a shortcut")
                continue
            self.assertLocalized(p.get("destination"), p["id"])
            if re.match(r"^https?://", target):
                self.assertTrue(target.startswith("https://"), f"{p['id']}: external portals must use https")
                continue
            path = (REPO_ROOT / "portals" / target).resolve()
            self.assertTrue(path.is_file(), f"{p['id']}: {target} does not exist")
            preview = p.get("previewImage")
            if preview:
                self.assertFalse(re.match(r"^https?://", preview), p["id"])

    def test_shortcuts(self):
        for p in self.portals:
            shortcut = p.get("shortcut")
            if not shortcut:
                continue
            self.assertIn(shortcut["icon"], SHORTCUT_ICONS, p["id"])
            self.assertLocalized(shortcut["label"], p["id"])
            self.assertLocalized(shortcut["title"], p["id"])

    def test_registry_is_the_only_source(self):
        # The lobby must not keep a second, hard-coded list of destinations in code
        # (type comments in src/types/ may show examples).
        pattern = re.compile(r"""targetUrl:\s*['"]|href=["']\./realms/|https://[a-z0-9-]+\.github\.io""")
        offenders = [
            str(path.relative_to(REPO_ROOT))
            for path in (REPO_ROOT / "portals" / "src").rglob("*.ts*")
            if "types" not in path.parts and pattern.search(path.read_text(encoding="utf-8"))
        ]
        self.assertEqual(offenders, [])


if __name__ == "__main__":
    unittest.main()
