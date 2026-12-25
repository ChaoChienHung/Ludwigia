import json
import os
import re
import unittest
from urllib.parse import urlparse

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
TOOLKIT_PATH = os.path.join(REPO_ROOT, "data", "Toolkit", "toolkit.json")
LANGS = ("en", "zh-Hant", "zh-Hans")
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")


class TestToolkitData(unittest.TestCase):

    @classmethod
    def setUpClass(cls):
        with open(TOOLKIT_PATH, "r", encoding="utf-8") as f:
            cls.data = json.load(f)

    def test_top_level_shape(self):
        self.assertEqual(self.data.get("version"), 1)
        self.assertIsInstance(self.data.get("stale_after_days"), int)
        self.assertGreater(self.data["stale_after_days"], 0)
        self.assertIsInstance(self.data.get("categories"), list)
        self.assertIsInstance(self.data.get("items"), list)
        self.assertGreater(len(self.data["items"]), 0)

    def test_categories_are_localized_and_unique(self):
        ids = [c["id"] for c in self.data["categories"]]
        self.assertEqual(len(ids), len(set(ids)))
        for cat in self.data["categories"]:
            for lang in LANGS:
                self.assertTrue(cat["title"].get(lang), f"{cat['id']} missing title.{lang}")

    def test_items_contract(self):
        category_ids = {c["id"] for c in self.data["categories"]}
        item_ids = [item["id"] for item in self.data["items"]]
        self.assertEqual(len(item_ids), len(set(item_ids)), "duplicate toolkit item ids")

        for item in self.data["items"]:
            label = item["id"]
            self.assertRegex(label, r"^[a-z0-9]+(?:-[a-z0-9]+)*$", "ids are used as DOM ids and download names")
            self.assertIn(item.get("kind"), {"prompt", "skill", "template", "blueprint"}, label)
            self.assertIn(item.get("category"), category_ids, label)
            if item.get("format") is not None:
                self.assertIn(item.get("format"), {"text", "artifact"}, label)
            self.assertIn(item.get("status"), {"active", "deprecated"}, label)
            for field in ("title", "summary"):
                for lang in LANGS:
                    self.assertTrue(item[field].get(lang), f"{label} missing {field}.{lang}")

            reference = item.get("reference")
            self.assertIsInstance(reference, str, f"{label}: reference must be present")
            self.assertTrue(reference, f"{label}: reference must not be empty")
            if reference != "Ludwig":
                parsed = urlparse(reference)
                self.assertEqual(parsed.scheme, "https", f"{label}: reference must use HTTPS")
                self.assertTrue(parsed.netloc, f"{label}: reference needs a host")

            # verified_with / verified_at go together; the freshness seal is derived from verified_at at runtime.
            verified_at = item.get("verified_at")
            verified_with = item.get("verified_with")
            self.assertEqual(verified_at is None, verified_with is None, f"{label}: set verified_with and verified_at together")
            if verified_at is not None:
                self.assertRegex(verified_at, DATE_RE, label)

            replaced_by = item.get("replaced_by")
            if replaced_by is not None:
                self.assertIn(replaced_by, item_ids, f"{label}: replaced_by points to unknown item")
                self.assertNotEqual(replaced_by, label)

    def test_sources_exist_and_skills_are_not_copied(self):
        for item in self.data["items"]:
            source = item.get("source", "")
            self.assertTrue(source and not source.startswith("/") and ".." not in source, item["id"])
            self.assertTrue(os.path.isfile(os.path.join(REPO_ROOT, source)), f"{item['id']}: missing {source}")
            if item["kind"] == "skill":
                # Skills can be local implementations in skills/<name>/SKILL.md or curated entries in data/Toolkit/
                if source.startswith("skills/"):
                    self.assertRegex(source, r"^skills/[^/]+/SKILL\.md$", item["id"])
                else:
                    self.assertTrue(source.startswith("data/Toolkit/"), item["id"])
            elif item["kind"] == "blueprint":
                self.assertRegex(source, r"^blueprints/[^/]+/DESCRIPTION\.md$", item["id"])
            elif item["kind"] == "prompt":
                self.assertTrue(source.startswith("data/Toolkit/prompts/"), item["id"])
            else:
                self.assertTrue(source.startswith("data/Toolkit/resources/"), item["id"])

            if "files" in item:
                self.assertIsInstance(item["files"], list, f"{item['id']}: files must be a list")
                self.assertGreater(len(item["files"]), 0, f"{item['id']}: files must not be empty")
                item_dir = os.path.dirname(source)
                for f_entry in item["files"]:
                    rel_path = f_entry["path"] if isinstance(f_entry, dict) else f_entry
                    target_path = rel_path if rel_path.startswith(("skills/", "data/")) else os.path.join(item_dir, rel_path)
                    self.assertTrue(os.path.isfile(os.path.join(REPO_ROOT, target_path)), f"{item['id']}: missing file {target_path}")

    def test_language_versions_are_one_item(self):
        # Translations of one resource are file tabs tagged with `lang`, not parallel items.
        for item in self.data["items"]:
            langs = [f.get("lang") for f in item.get("files", []) if isinstance(f, dict) and f.get("lang")]
            for lang in langs:
                self.assertIn(lang, LANGS, f"{item['id']}: unknown file lang {lang}")
            self.assertEqual(len(langs), len(set(langs)), f"{item['id']}: duplicate file lang")

    def test_prompt_slots_fit_the_highlighter(self):
        # grimoire-labs.js highlights {{...}} slots of at most 120 characters without nested braces.
        for item in self.data["items"]:
            if item["kind"] != "prompt":
                continue
            item_dir = os.path.dirname(item["source"])
            paths = [item["source"]] + [os.path.join(item_dir, f["path"] if isinstance(f, dict) else f) for f in item.get("files", [])]
            for path in set(paths):
                with open(os.path.join(REPO_ROOT, path), encoding="utf-8") as fh:
                    text = fh.read()
                for slot in re.findall(r"\{\{(.*?)\}\}", text, re.S):
                    self.assertTrue(0 < len(slot) <= 120 and "{" not in slot and "\n" not in slot, f"{path}: slot {slot!r}")
                # A slot right after a "Label:" must hold only the default, or the page shows the name twice
                # ("Identity: identity: ..."); the name-inside form is for slots without a label in front.
                for named in re.findall(r"[:：][ \t]*\{\{([^{}:：\n]{1,40}[:：][^{}\n]*)\}\}", text):
                    self.fail(f"{path}: labelled slot repeats its name: {{{{{named}}}}}")

    def test_type_and_purpose_are_independent_facets(self):
        pairs = {(item["kind"], item["category"]) for item in self.data["items"]}
        self.assertIn(("skill", "writing"), pairs)
        self.assertIn(("prompt", "writing"), pairs)
        self.assertIn(("template", "site-building"), pairs)
        self.assertIn(("template", "writing"), pairs)


    def test_docs_pack_and_ieee_resource(self):
        items = {item["id"]: item for item in self.data["items"]}
        pack = items["docs-pack-template"]
        self.assertEqual([entry["label"] for entry in pack["files"]], [
            "README.md", "agents/guardrails.md", "agents/provenance.md",
            "agents/evals.md", "agents/workflows.md",
            "rules/documentation-rules.md", "rules/verification-rules.md", "workflows/documentation-sync-workflow.md",
            "specs/feature-spec.md", "rules/feature-rules.md", "workflows/task-workflow.md",
            "guide/decision-guide.md", "design/decision-design.md", "tech/implementation.md",
            "templates/document-templates.md",
        ])
        ieee = items["ieee-conference-paper"]
        self.assertEqual((ieee["kind"], ieee["category"]), ("template", "writing"))
        self.assertEqual(ieee["source"], "data/Toolkit/resources/ieee-conference-paper/README.md")
        self.assertTrue(all(entry["path"] == entry["label"] for entry in ieee["files"]))
        self.assertEqual(urlparse(ieee["reference"]).hostname, "conferences.ieeeauthorcenter.ieee.org")

    def test_skills_and_blueprints_list_every_file_in_their_folder(self):
        # The Toolkit page shows a skill or blueprint as a folder tree built from `files`, so the list
        # must cover the whole folder (SKILL.md, references/, scripts/, assets/, agents/).
        for item in self.data["items"]:
            source = item.get("source", "")
            if not source.startswith(("skills/", "blueprints/")):
                continue
            root = os.path.join(REPO_ROOT, os.path.dirname(source))
            actual = sorted(
                os.path.relpath(os.path.join(dirpath, name), root)
                for dirpath, _, names in os.walk(root)
                if "__pycache__" not in dirpath
                for name in names
                if not name.startswith(".")
            )
            listed = [f if isinstance(f, str) else f["path"] for f in item.get("files", [])] or [os.path.basename(source)]
            with self.subTest(item=item["id"]):
                self.assertEqual(sorted(listed), actual, f"{item['id']}: files must list every file in {os.path.dirname(source)}")

    def test_every_blueprint_is_listed(self):
        folders = {f"blueprints/{p}/DESCRIPTION.md" for p in os.listdir(os.path.join(REPO_ROOT, "blueprints"))
                   if os.path.isdir(os.path.join(REPO_ROOT, "blueprints", p))}
        self.assertEqual({i["source"] for i in self.data["items"] if i["kind"] == "blueprint"}, folders)

    def test_nojekyll_protects_frontmatter_markdown_sources(self):
        # Without .nojekyll at repo root, GitHub Pages runs Jekyll and converts YAML-frontmatter
        # .md files (such as skills/*/SKILL.md) into .html, causing raw .md fetches to 404.
        frontmatter_md = []
        for item in self.data["items"]:
            item_dir = os.path.dirname(item["source"])
            paths = [item["source"]] + [
                (f["path"] if isinstance(f, dict) else f)
                if (f["path"] if isinstance(f, dict) else f).startswith(("skills/", "data/"))
                else os.path.join(item_dir, f["path"] if isinstance(f, dict) else f)
                for f in item.get("files", [])
            ]
            for rel_path in sorted(set(paths)):
                if not rel_path.endswith(".md"):
                    continue
                full_path = os.path.join(REPO_ROOT, rel_path)
                with open(full_path, "r", encoding="utf-8") as fh:
                    first_line = fh.readline()
                if first_line in ("---\n", "---\r\n"):
                    frontmatter_md.append(rel_path)

        if frontmatter_md:
            self.assertTrue(
                os.path.isfile(os.path.join(REPO_ROOT, ".nojekyll")),
                f".nojekyll is required at repo root so GitHub Pages serves frontmatter .md files raw instead of 404ing: {frontmatter_md[:5]}",
            )


if __name__ == "__main__":
    unittest.main()
