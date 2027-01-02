import re
import unittest
from pathlib import Path


class PatternReferenceTests(unittest.TestCase):
    def test_gof_catalog(self):
        skill = Path(__file__).resolve().parents[1] / "skills" / "pattern-refactor"
        content = (skill / "references/patterns.md").read_text(encoding="utf-8")
        expected = {
            "Creational": "Factory Method|Abstract Factory|Builder|Prototype|Singleton",
            "Structural": "Adapter|Bridge|Composite|Decorator|Facade|Flyweight|Proxy",
            "Behavioral": (
                "Chain of Responsibility|Command|Interpreter|Iterator|Mediator|Memento|"
                "Observer|State|Strategy|Template Method|Visitor"
            ),
        }
        for category, names in expected.items():
            with self.subTest(category=category):
                section = content.split(f"## {category} patterns", 1)[1].split("\n## ", 1)[0]
                rows = re.findall(r"^\| \*\*(.+?)\*\* \|", section, re.MULTILINE)
                self.assertCountEqual(rows, names.split("|"))
