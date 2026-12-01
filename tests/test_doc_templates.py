"""Keep Ludwigia's documentation instances aligned with their Toolkit templates.

The Toolkit template is the source of the portable documentation paradigm.
An instance may translate its content, but each template heading must still
appear in the matching instance heading (e.g. ``## 不可退化邊界（Non-Negotiable Boundaries）``),
and no template note or unfilled ``[placeholder]`` may remain.
"""

from pathlib import Path
import re
import unittest


REPO_ROOT = Path(__file__).resolve().parents[1]
TEMPLATE_INSTANCE_PAIRS = [
    (f"data/Toolkit/resources/docs-agents/{name}.md", f"docs/agents/{name}.md")
    for name in ("guardrails", "evals", "workflows", "provenance")
]
HEADING = re.compile(r"^(#{1,2}) (.+?)\s*$", re.MULTILINE)
# A bracketed span not followed by "(" is an unfilled placeholder, e.g. "[test command]".
PLACEHOLDER = re.compile(r"\[(?![ xX]\])[^\]\n]+\](?!\()")


def _headings(text):
    return [(len(level), title) for level, title in HEADING.findall(text)]


class TestDocTemplates(unittest.TestCase):
    def test_instance_keeps_template_headings(self):
        for template_path, instance_path in TEMPLATE_INSTANCE_PAIRS:
            template = _headings((REPO_ROOT / template_path).read_text(encoding="utf-8"))
            instance = _headings((REPO_ROOT / instance_path).read_text(encoding="utf-8"))
            for level, title in template:
                with self.subTest(instance=instance_path, heading=title):
                    self.assertTrue(
                        any(lv == level and title in t for lv, t in instance),
                        f"{instance_path} needs a level-{level} heading containing the template heading '{title}'",
                    )

    def test_instance_has_no_template_leftovers(self):
        for _, instance_path in TEMPLATE_INSTANCE_PAIRS:
            text = (REPO_ROOT / instance_path).read_text(encoding="utf-8")
            with self.subTest(instance=instance_path):
                self.assertNotIn("Template note", text)
                self.assertEqual(PLACEHOLDER.findall(text), [], f"unfilled placeholders in {instance_path}")


if __name__ == "__main__":
    unittest.main()
