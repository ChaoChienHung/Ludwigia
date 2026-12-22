import unittest

from StageB.Family.baseline.model import fit, predict


class ModelTest(unittest.TestCase):
    def test_learns_the_most_common_answer(self):
        cases = [{'request': {'input': 'Hi '}, 'expected': e} for e in ('hello', 'hey', 'hello')]
        self.assertEqual(fit(cases), {'hi': 'hello'})
        self.assertEqual(predict({'hi': 'hello'}, 'hi'), 'hello')
        self.assertEqual(predict({'hi': 'hello'}, 'new'), 'new')


if __name__ == '__main__':
    unittest.main()
