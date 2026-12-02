"""Keep Ludwigia's documentation instances aligned with their Toolkit templates.

The Toolkit template is the source of the portable documentation paradigm.
An instance may translate its content, but each template heading (levels 1-2)
must still appear in the matching instance heading, e.g.
``## 不可退化邊界（Non-Negotiable Boundaries）``. Template headings that are
pure placeholders (``# [Project name]``) or are followed by ``<!-- optional -->``
are not required. No template note or unfilled ``[placeholder]`` may remain.
"""

from pathlib import Path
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
