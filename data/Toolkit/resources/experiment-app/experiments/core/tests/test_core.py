import tempfile
import unittest
from pathlib import Path

from core.compare import paired_p
from core.runs import Run
from core.scoring import score


class CoreTest(unittest.TestCase):
    def test_scoring(self):
        cases = [{'id': 'x', 'expected': ['b']}, {'id': 'y', 'expected': ['z']}]
        self.assertEqual(score(cases, {'x': ['a', 'b'], 'y': ['a']}), {'top1': 0, 'mrr': 0.25})
        self.assertEqual(paired_p([True, False], [True, False]), (0, 0, 1.0))
        self.assertEqual(paired_p([False] * 5, [True] * 5), (5, 0, 0.0625))

    def test_run_refuses_changed_settings_and_a_second_test(self):
        with tempfile.TemporaryDirectory() as temp:
            folder = Path(temp) / 'r1'
            run = Run(folder, {'depth': 1})
            Run(folder, {'depth': 1}).save('validation', 's', {'top1': 1}, {})
            run.save('validation', 's', {'top1': 1}, {})
            with self.assertRaisesRegex(SystemExit, 'different depth'):
                Run(folder, {'depth': 2})
            run.save('test', 's', {'top1': 1}, {})
            with self.assertRaisesRegex(SystemExit, 'tested once'):
                run.save('test', 's', {'top1': 1}, {})


if __name__ == '__main__':
    unittest.main()
