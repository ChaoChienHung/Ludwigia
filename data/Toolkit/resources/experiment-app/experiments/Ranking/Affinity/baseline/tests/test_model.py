import unittest

from Ranking.Affinity.baseline.model import fit, rank

ITEMS = [{'id': 'tent', 'category': 'camping'}, {'id': 'stove', 'category': 'camping'}, {'id': 'novel', 'category': 'books'}]


class AffinityTest(unittest.TestCase):
    def test_learns_from_history_and_keeps_ties_in_order(self):
        counts = fit([{'request': {'history': ['tent'], 'items': ITEMS}, 'expected': ['stove']}])
        self.assertEqual(counts, {'camping': {'camping': 1}})
        candidates = [{'id': 'novel'}, {'id': 'stove'}]
        self.assertEqual([h['id'] for h in rank(counts, {'history': ['tent'], 'items': ITEMS}, candidates)], ['stove', 'novel'])
        self.assertEqual([h['id'] for h in rank(counts, {'history': [], 'items': ITEMS}, candidates)], ['novel', 'stove'])


if __name__ == '__main__':
    unittest.main()
