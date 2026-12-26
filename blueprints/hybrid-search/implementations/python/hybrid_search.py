#!/usr/bin/env python3
"""Hybrid Search: merge a BM25 keyword ranking with a semantic vector ranking.

A function from your project computes the vectors; no model is built in:

    def embed(texts, kind):  # kind is "query" or "passage"
        return [[0.1, 0.2, ...], ...]  # one vector per text

    python3 hybrid_search.py "how to avoid running out of memory" --in docs --embed my_model:embed
"""
import importlib
import math
import os
import sys

from bm25_search import BM25
from search_text import SearchError, fuse, ranked, run_cli

DEPTH = 50


def unit(vector):
    values = [float(v) for v in vector]
    length = math.sqrt(sum(v * v for v in values))
    if not values or not math.isfinite(length):
        raise SearchError('embed returned an empty or invalid vector.')
    return [v / (length or 1) for v in values]


class Semantic:
    def __init__(self, sections, embed):
        self.embed, self.ids = embed, [s['id'] for s in sections]
        texts = ['\n'.join(dict.fromkeys(x for x in (s.get('title'), s.get('heading'), s['body']) if x)) for s in sections]
        self.vectors = self.encode(texts, 'passage')

    def encode(self, texts, kind):
        vectors = [unit(v) for v in self.embed(texts, kind)] if texts else []
        if len(vectors) != len(texts):
            raise SearchError(f'embed received {len(texts)} texts but returned {len(vectors)} vectors.')
        return vectors

    def search(self, query):
        [wanted] = self.encode([query], 'query')
        if any(len(v) != len(wanted) for v in self.vectors):
            raise SearchError('Query and section vectors differ in length; use the same model for both.')
        return ranked({i: sum(a * b for a, b in zip(wanted, v)) for i, v in zip(self.ids, self.vectors)})


class Hybrid:
    def __init__(self, sections, embed, depth=DEPTH):
        self.engines, self.depth = [BM25(sections), Semantic(sections, embed)], depth

    def search(self, query):
        return fuse([engine.search(query)[:self.depth] for engine in self.engines])


def load_embed(name):
    module, _, function = name.partition(':')
    sys.path.insert(0, os.getcwd())
    try:
        return getattr(importlib.import_module(module), function)
    except (ImportError, AttributeError, ValueError) as error:
        raise SearchError(f'Cannot load --embed {name}: {error}') from None


if __name__ == '__main__':
    sys.exit(run_cli(__file__, 'Hybrid Search: BM25 plus semantic vectors', lambda sections, args: Hybrid(sections, load_embed(args.embed)),
                     lambda parser: parser.add_argument('--embed', required=True, metavar='MODULE:FUNCTION', help='function that computes vectors')))
