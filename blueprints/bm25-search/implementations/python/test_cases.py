"""Cases from DESCRIPTION.md. Run: python3 -m unittest test_cases"""
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from bm25_search import BM25
from search_text import parse_sections, search_all, tokenize

SCRIPT = Path(__file__).with_name('bm25_search.py')


def section(name, body, heading='', title=''):
    return {'id': f'{name}:1', 'title': title, 'heading': heading, 'body': body}


def ids(hits):
    return [h['id'] for h in hits]


class Cases(unittest.TestCase):
    def test_c01_headings_and_lines(self):
        title, sections = parse_sections('---\ntitle: Test\n---\n# One\n\n```sh\n# not a heading\n```\n\n## Two\ncontent\n')
        self.assertEqual(title, 'Test')
        self.assertEqual([(s['line'], s['heading']) for s in sections], [(1, ''), (4, 'One'), (10, 'Two')])
        self.assertIn('# not a heading', sections[1]['body'])

    def test_c02_tokens(self):
        self.assertEqual(tokenize('ＢＭ25 negatives 負採樣'), ['bm25', 'negative', '負採', '採樣'])

    def test_c03_rare_words_and_headings(self):
        engine = BM25([section('a', 'model training'), section('b', 'model quantization'), section('c', 'model deployment')])
        self.assertEqual(ids(engine.search('model quantization'))[0], 'b:1')
        engine = BM25([section('a', 'cache guide'), section('b', 'other guide', heading='cache')])
        self.assertEqual(ids(engine.search('cache')), ['b:1', 'a:1'])

    def test_c04_two_phrasings(self):
        engine = BM25([section('zh', '負採樣的做法'), section('en', 'How negative sampling works'), section('x', 'unrelated')])
        self.assertEqual(set(ids(search_all(engine, ['負採樣', 'negative sampling']))), {'zh:1', 'en:1'})

    def test_c05_per_file(self):
        many = [{**section('a', 'cache cache'), 'id': f'a:{n}'} for n in range(1, 6)]
        found = ids(search_all(BM25(many + [section('b', 'cache and many other words')]), ['cache'], per_file=2))
        self.assertEqual((sum(i.startswith('a:') for i in found), 'b:1' in found), (2, True))

    def test_c06_and_c07_command_line(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp).resolve()
            outside = root / 'outside.md'
            outside.write_text('# Outside\ncache\n', encoding='utf-8')
            docs = root / 'repo/docs'
            for name in ('a.md', '.hidden/b.md', 'node_modules/c.md'):
                (docs / name).parent.mkdir(parents=True, exist_ok=True)
                (docs / name).write_text('# Title\nAbout the cache\n', encoding='utf-8')
            (docs / 'link.md').symlink_to(outside)
            tools = root / 'repo/tools'
            tools.mkdir()
            for file in SCRIPT.parent.glob('*search*.py'):
                (tools / file.name).write_bytes(file.read_bytes())
            (tools / 'search.json').write_text('{"paths": ["../docs", "../missing"]}', encoding='utf-8')
            before = sorted(map(str, docs.rglob('*')))

            def run(*args):
                return subprocess.run([sys.executable, '-B', str(tools / SCRIPT.name), *args], cwd=root, capture_output=True, text=True, encoding='utf-8')

            hit = run('cache', '--json')
            self.assertEqual([r['location'] for r in json.loads(hit.stdout)], ['repo/docs/a.md:1'])
            self.assertIn('../missing', hit.stderr)
            self.assertEqual(json.loads(run('zzzz', '--json').stdout), [])
            for bad in ([' '], ['cache', '--in', 'nowhere'], ['cache', '--limit', '0']):
                result = run(*bad)
                self.assertNotEqual(result.returncode, 0)
                self.assertTrue(result.stderr.strip())
                self.assertNotIn('Traceback', result.stderr)
            self.assertEqual(sorted(map(str, docs.rglob('*'))), before)

            for name, kind in (('m.md', 'source'), ('n.md', 'synthesis')):
                (docs / name).write_text(f'---\ntype: {kind}\n---\n# Same\nzebra\n', encoding='utf-8')
            first = lambda: json.loads(run('zebra', '--json').stdout)[0]['location'].split(':')[0]
            self.assertEqual(first(), 'repo/docs/m.md')
            (tools / 'search.json').write_text('{"paths": ["../docs"], "boost": {"type": {"synthesis": 1.2}}}', encoding='utf-8')
            self.assertEqual(first(), 'repo/docs/n.md')


if __name__ == '__main__':
    unittest.main()
