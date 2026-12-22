import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(ROOT), str(ROOT.parent / 'app')]
from core.pipeline import APP_NODES, Runner, load, plan  # noqa: E402
from evaluate import first_hit, paired_p  # noqa: E402


class ExperimentsTest(unittest.TestCase):
    def test_scoring(self):
        self.assertEqual(first_hit(['a', 'b'], ['b']), 2)
        self.assertIsNone(first_hit(['a'], ['b']))
        self.assertEqual(paired_p([True, False], [True, False]), (0, 0, 1.0))
        self.assertEqual(paired_p([False] * 5, [True] * 5), (5, 0, 0.0625))

    def test_every_candidate_dag_is_valid(self):
        runner = Runner([APP_NODES, ROOT / 'nodes'])
        for path in (ROOT / 'pipelines').glob('*/*.json'):
            for name in plan(load(path)):
                runner.find(load(path)['nodes'][name]['use'])


if __name__ == '__main__':
    unittest.main()
