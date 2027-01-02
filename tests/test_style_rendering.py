import unittest
from pathlib import Path

from tools.content.templates import _load_style


class StyleRenderingTests(unittest.TestCase):
    def test_shared_blocks_and_heading_variants(self):
        root = str(Path(__file__).resolve().parents[1])
        for name, css, heading in [
            ("plain", "page-text", '<h2 class="mt-4">A</h2>'),
            ("cards", "page-text", '<h2 class="mb-3">A</h2>'),
            ("default", "mb-3", '<h3 class="mb-3">A</h3>'),
        ]:
            with self.subTest(name=name):
                style, _, _ = _load_style(root, name)
                self.assertEqual(style.after_document(), [])
                self.assertEqual(bool(style.before_heading(2)), name == "cards")
                self.assertEqual(style.heading(2, "A"), heading)
                self.assertEqual(style.before_heading(5), [])
                self.assertEqual(style.after_document(), ["</div>"] if name == "cards" else [])
                self.assertEqual(style.after_document(), [])
                self.assertEqual(style.paragraph("a"), f'<p class="{css}">a</p>')
                for tag in ("ol", "ul"):
                    self.assertEqual(getattr(style, tag)(["a", "b"]),
                                     f'<{tag} class="{css}">\n<li>a</li>\n<li>b</li>\n</{tag}>')
                self.assertIn('<td>B</td>', style.table(["A"], [["B"]]))
                self.assertIn('language-a&quot;">&lt;&amp;', style.codeblock('<&', 'a"'))
