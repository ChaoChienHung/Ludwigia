import json
import os
import unittest

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
REQUIRED_LANGS = ("en", "zh-Hant", "zh-Hans")


class TestProjectsData(unittest.TestCase):

    def _load_projects(self):
        path = os.path.join(REPO_ROOT, "data", "Projects", "projects.json")
        self.assertTrue(os.path.isfile(path), f"Missing file: {path}")
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)

    def _assert_localized(self, value, context):
        self.assertIsInstance(value, dict, f"{context} must be a localized dict")
        for lang in REQUIRED_LANGS:
            text = str(value.get(lang, "") or "").strip()
            self.assertTrue(text, f"{context} missing non-empty '{lang}' translation")

    def test_projects_json_structure_and_items(self):
        data = self._load_projects()

        self.assertEqual(data.get("version"), 1)
        categories = data.get("categories")
        items = data.get("items")
        self.assertIsInstance(categories, list)
        self.assertIsInstance(items, list)
        self.assertEqual(len(items), 15)

        cat_ids = []
        for cat in categories:
            cid = str(cat.get("id", "") or "").strip()
            self.assertTrue(cid)
            cat_ids.append(cid)
            self._assert_localized(cat.get("label"), f"category:{cid}.label")

        self.assertEqual(len(cat_ids), len(set(cat_ids)), "Duplicate category IDs")
        self.assertIn("all", cat_ids)
        valid_item_cats = set(cat_ids) - {"all"}

        seen_anchors = set()
        for item in items:
            pid = str(item.get("id", "") or "").strip()
            self.assertTrue(pid, "Project item missing id")
            self.assertNotIn(pid, seen_anchors, f"Duplicate anchor id: {pid}")
            seen_anchors.add(pid)
            self.assertNotIn("featured", item, f"{pid}: unused 'featured' key should not be kept")

            aliases = item.get("aliases", [])
            self.assertIsInstance(aliases, list, f"{pid}: aliases must be a list")
            for alias in aliases:
                self.assertIsInstance(alias, str)
                self.assertTrue(alias.strip())
                self.assertNotIn(alias, seen_anchors, f"Duplicate alias anchor: {alias}")
                seen_anchors.add(alias)

            self.assertTrue(str(item.get("name", "") or "").strip(), f"{pid}: missing name")
            self.assertIn(item.get("category"), valid_item_cats, f"{pid}: invalid category")

            repo = str(item.get("repo", "") or "").strip()
            self.assertTrue(repo.startswith("https://github.com/"), f"{pid}: invalid GitHub repo URL {repo}")

            stack = item.get("stack", [])
            self.assertIsInstance(stack, list)
            self.assertGreater(len(stack), 0, f"{pid}: stack must not be empty")

            self._assert_localized(item.get("tagline"), f"{pid}.tagline")
            self._assert_localized(item.get("summary"), f"{pid}.summary")

            for field in ("features", "scope"):
                entries = item.get(field)
                self.assertIsInstance(entries, list, f"{pid}.{field} must be a list")
                self.assertGreater(len(entries), 0, f"{pid}.{field} must not be empty")
                for idx, entry in enumerate(entries):
                    self._assert_localized(entry, f"{pid}.{field}[{idx}]")

    def test_legacy_deep_links_preserved_and_sesame_removed(self):
        data = self._load_projects()
        anchors = set()
        for item in data["items"]:
            anchors.add(item["id"])
            anchors.update(item.get("aliases", []))

        expected_anchors = {
            "spaceshipX",
            "ludwigia",
            "karen",
            "mentorion",
            "detoxio",
            "commentDetoxifier",
            "piggynest",
            "bookkeeping",
            "scriba",
            "vellichor",
        }
        self.assertTrue(expected_anchors.issubset(anchors), f"Missing anchors: {expected_anchors - anchors}")
        self.assertNotIn("sesame", anchors)

    def test_shared_navbar_links_to_projects_page(self):
        nav_path = os.path.join(REPO_ROOT, "pages", "_shared", "navbar.html")
        with open(nav_path, "r", encoding="utf-8") as f:
            nav_html = f.read()
        self.assertIn('href="{{REPO_PREFIX}}pages/projects.html"', nav_html)
        self.assertNotIn("projectsDropdown", nav_html)
        self.assertNotIn("#sesame", nav_html)

    def test_carousel_assets_and_i18n_bundle(self):
        for filename in ("Mentorion.png", "Ludwigia.mp4", "Nexus.mp4", "PiggyNest.mp4", "SpaceshipX_gameplay.mp4"):
            asset_path = os.path.join(REPO_ROOT, "assets", "images", "projects", filename)
            self.assertTrue(os.path.isfile(asset_path), f"Missing file: {asset_path}")

        path = os.path.join(REPO_ROOT, "i18n", "projects.json")
        self.assertTrue(os.path.isfile(path), f"Missing file: {path}")
        with open(path, "r", encoding="utf-8") as f:
            bundle = json.load(f)

        self._assert_localized(bundle.get("title"), "i18n/projects.json:title")
        entries = bundle.get("entries", [])
        self.assertGreaterEqual(len(entries), 7)
        for idx, entry in enumerate(entries):
            self.assertTrue(str(entry.get("selector", "") or "").strip())
            self._assert_localized(entry.get("text"), f"i18n/projects.json:entries[{idx}].text")


if __name__ == "__main__":
    unittest.main()
