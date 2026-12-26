"""Cases from DESCRIPTION.md. Run: python3 -m unittest test_cases"""
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from bm25_search import BM25
from hybrid_search import Hybrid
from search_text import SearchError

SCRIPT = Path(__file__).with_name('hybrid_search.py')
SECTIONS = [{'id': 'gpu', 'title': '', 'heading': '', 'body': 'graphics card capacity exceeded'},
            {'id': 'history', 'title': '', 'heading': '', 'body': 'the history of memory'}]


def embed(texts, kind):
    return [[1, 0.1] if 'exceeded' in t or 'enough' in t else [0.1, 1] for t in texts]


class Cases(unittest.TestCase):
    def test_c01_command_line(self):
        with tempfile.TemporaryDirectory() as tmp:
            Path(tmp, 'a.md').write_text('# Title\nAbout the cache\n', encoding='utf-8')
            Path(tmp, 'my_model.py').write_text('def embed(texts, kind):\n    return [[1, 0] for _ in texts]\n', encoding='utf-8')

            def run(*args):
                return subprocess.run([sys.executable, '-B', str(SCRIPT), *args], cwd=tmp, capture_output=True, text=True, encoding='utf-8')

            hit = run('cache', '--json', '--embed', 'my_model:embed')
            self.assertEqual([r['location'] for r in json.loads(hit.stdout)], ['./a.md:1'])
            for name in ('missing:embed', 'my_model:nothing', 'my_model'):
                self.assertEqual(run('cache', '--embed', name).returncode, 2, name)

    def test_c02_different_words(self):
        self.assertNotIn('gpu', [h['id'] for h in BM25(SECTIONS).search('not enough memory')])
        self.assertEqual({h['id'] for h in Hybrid(SECTIONS, embed).search('not enough memory')}, {'gpu', 'history'})

    def test_c03_query_and_passage(self):
        calls = []

        def spy(texts, kind):
            calls.append((kind, len(texts)))
            return embed(texts, kind)

        engine = Hybrid(SECTIONS, spy)
        engine.search('one')
        engine.search('two')
        self.assertEqual(calls, [('passage', 2), ('query', 1), ('query', 1)])

    def test_c04_bad_vectors(self):
        for bad in ([[1, 0]], [[], []], [[float('nan'), 0], [1, 0]]):
            with self.assertRaises(SearchError):
                Hybrid(SECTIONS, lambda texts, kind: bad)
        with self.assertRaises(SearchError):
            Hybrid(SECTIONS, lambda texts, kind: [[1, 0]] * len(texts) if kind == 'passage' else [[1, 0, 0]]).search('one')


if __name__ == '__main__':
    unittest.main()
