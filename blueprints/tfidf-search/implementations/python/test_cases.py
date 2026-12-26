"""Cases from DESCRIPTION.md. Run: python3 -m unittest test_cases"""
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from tfidf_search import TFIDF

SCRIPT = Path(__file__).with_name('tfidf_search.py')


def section(name, body):
    return {'id': name, 'title': '', 'heading': '', 'body': body}


class Cases(unittest.TestCase):
    def test_c01_command_line(self):
        with tempfile.TemporaryDirectory() as tmp:
            Path(tmp, 'a.md').write_text('# Title\nAbout the cache\n', encoding='utf-8')

            def run(*args):
                return subprocess.run([sys.executable, '-B', str(SCRIPT), *args], cwd=tmp, capture_output=True, text=True, encoding='utf-8')

            self.assertEqual([r['location'] for r in json.loads(run('cache', '--json').stdout)], ['./a.md:1'])
            self.assertEqual(json.loads(run('zzzz', '--json').stdout), [])
            self.assertEqual(run('cache', '--in', 'nowhere').returncode, 2)

    def test_c02_score_range(self):
        hits = TFIDF([section('same', 'model quantization'), section('part', 'model training'), section('none', 'database')]).search('model quantization')
        self.assertEqual([h['id'] for h in hits], ['same', 'part'])
        self.assertAlmostEqual(hits[0]['score'], 1)
        self.assertTrue(0 < hits[1]['score'] < 1)

    def test_c03_similar(self):
        engine = TFIDF([section('a', 'how negative sampling works'), section('b', 'negative sampling and loss'), section('c', 'database indexes')])
        hits = [h['id'] for h in engine.similar('a')]
        self.assertEqual(hits[0], 'b')
        self.assertNotIn('a', hits)
        with self.assertRaises(KeyError):
            engine.similar('missing')


if __name__ == '__main__':
    unittest.main()
