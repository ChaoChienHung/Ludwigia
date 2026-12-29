"""Keep Ludwigia's documentation instances aligned with their Toolkit templates.

The Toolkit template is the source of the portable documentation paradigm.
An instance may translate its content, but each template heading (levels 1-2)
must still appear in the matching instance heading, e.g.
``## 不可退化邊界（Non-Negotiable Boundaries）``. Template headings that are
pure placeholders (``# [Project name]``) or are followed by ``<!-- optional -->``
are not required. No template note or unfilled ``[placeholder]`` may remain.
"""

from pathlib import Path
import json
import shutil
import tempfile
import re
import unittest


REPO_ROOT = Path(__file__).resolve().parents[1]
RESOURCES = "data/Toolkit/resources"
TEMPLATE_INSTANCE_PAIRS = [
    (f"{RESOURCES}/agent-rules-template.md", "AGENTS.md"),
    (f"{RESOURCES}/project-readme-template.md", "README.md"),
    (f"{RESOURCES}/agent-handoff-template.md", "HANDOFF.md"),
    (f"{RESOURCES}/project-todo-template.md", "TODO.md"),
    (f"{RESOURCES}/project-review-template.md", "REVIEW.md"),
    (f"{RESOURCES}/docs-readme-template.md", "docs/README.md"),
] + [
    (f"{RESOURCES}/docs-agents/{name}.md", f"docs/agents/{name}.md")
    for name in ("guardrails", "evals", "workflows", "provenance")
]
HEADING = re.compile(r"^(#{1,2}) (.+?)\s*$", re.MULTILINE)
OPTIONAL = re.compile(r"^(#{1,2}) (.+?)\s*\n<!-- optional -->", re.MULTILINE)
# A bracketed span not followed by "(" is an unfilled placeholder, e.g. "[test command]".
# Checkboxes ("[ ]", "[x]") and GitHub alerts ("[!TIP]") are allowed.
PLACEHOLDER = re.compile(r"\[(?![ xX]\])(?!!)[^\]\n]+\](?!\()")
FENCE = re.compile(r"```.*?```", re.DOTALL)


def _read(path):
    return (REPO_ROOT / path).read_text(encoding="utf-8")


def _required_headings(template_text):
    optional = {(len(level), title) for level, title in OPTIONAL.findall(template_text)}
    return [
        (len(level), title)
        for level, title in HEADING.findall(FENCE.sub("", template_text))
        if "[" not in title and (len(level), title) not in optional
    ]


def _instance_headings(text):
    return [(len(level), title) for level, title in HEADING.findall(FENCE.sub("", text))]


class TestDocTemplates(unittest.TestCase):
    def test_documentation_framework_stages_with_resolvable_links(self):
        data = json.loads(_read("data/Toolkit/toolkit.json"))
        pack = next(item for item in data["items"] if item["id"] == "docs-pack-template")
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            docs = root / "docs"
            docs.mkdir()
            for name, source in (("AGENTS.md", "agent-rules-template.md"),
                                 ("README.md", "project-readme-template.md")):
                shutil.copy(REPO_ROOT / RESOURCES / source, root / name)
            for entry in pack["files"]:
                target = docs / entry["label"]
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy(REPO_ROOT / Path(pack["source"]).parent / entry["path"], target)
            for document in docs.rglob("*.md"):
                text = FENCE.sub("", document.read_text(encoding="utf-8"))
                for link in re.findall(r"(?<!!)\[[^\]]+\]\(([^)]+)\)", text):
                    path = link.split("#", 1)[0]
                    if path and "://" not in path:
                        with self.subTest(document=document.relative_to(root), link=link):
                            self.assertTrue((document.parent / path).is_file())

    def test_agent_entry_order_and_size(self):
        expected = [
            "Project Context", "Getting Started", "Commands",
            "Project-Specific Instructions", "Boundaries",
            "Non-Regression Invariants", "Documentation & Skills",
            "Verification & Handoff",
        ]
        for path in (f"{RESOURCES}/agent-rules-template.md", "AGENTS.md"):
            with self.subTest(path=path):
                content = _read(path)
                headings = [title for level, title in _instance_headings(content)
                            if level == 2]
                self.assertEqual([h for h in headings if h in expected], expected)
                self.assertLessEqual(len(content.encode("utf-8")), 12 * 1024)

    def test_instance_keeps_template_headings(self):
        for template_path, instance_path in TEMPLATE_INSTANCE_PAIRS:
            instance = _instance_headings(_read(instance_path))
            for level, title in _required_headings(_read(template_path)):
                with self.subTest(instance=instance_path, heading=title):
                    self.assertTrue(
                        any(lv == level and title in t for lv, t in instance),
                        f"{instance_path} needs a level-{level} heading containing the template heading '{title}'",
                    )

    def test_instance_has_no_template_leftovers(self):
        for _, instance_path in TEMPLATE_INSTANCE_PAIRS:
            text = _read(instance_path)
            with self.subTest(instance=instance_path):
                self.assertNotIn("Template note", text)
                prose = FENCE.sub("", text)
                prose = re.sub(r"`[^`\n]*`|\$[^$\n]+\$", "", prose)  # inline code and math
                self.assertEqual(PLACEHOLDER.findall(prose), [], f"unfilled placeholders in {instance_path}")


if __name__ == "__main__":
    unittest.main()
