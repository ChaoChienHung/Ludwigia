#!/usr/bin/env python3
"""Hybrid Search：合併 BM25 關鍵字排名與語意向量排名。

向量由專案提供的函式計算，這裡不綁任何模型：

    def embed(texts, kind):  # kind 是 "query" 或 "passage"
        return [[0.1, 0.2, ...], ...]  # 每段文字一個向量

    python3 hybrid_search.py "怎麼避免記憶體不足" --in docs --embed my_model:embed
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
        raise SearchError('embed 回傳了空的或無效的向量。')
    return [v / (length or 1) for v in values]


class Semantic:
    def __init__(self, sections, embed):
        self.embed, self.ids = embed, [s['id'] for s in sections]
        texts = ['\n'.join(dict.fromkeys(x for x in (s.get('title'), s.get('heading'), s['body']) if x)) for s in sections]
        self.vectors = self.encode(texts, 'passage')

    def encode(self, texts, kind):
        vectors = [unit(v) for v in self.embed(texts, kind)] if texts else []
        if len(vectors) != len(texts):
            raise SearchError(f'embed 收到 {len(texts)} 段文字，卻回傳 {len(vectors)} 個向量。')
        return vectors

    def search(self, query):
        [wanted] = self.encode([query], 'query')
        if any(len(v) != len(wanted) for v in self.vectors):
            raise SearchError('問題和段落的向量長度不同，請確認使用同一個模型。')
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
        raise SearchError(f'無法載入 --embed {name}：{error}') from None


if __name__ == '__main__':
    sys.exit(run_cli(__file__, 'Hybrid Search：BM25 加語意向量', lambda sections, args: Hybrid(sections, load_embed(args.embed)),
                     lambda parser: parser.add_argument('--embed', required=True, metavar='MODULE:FUNCTION', help='計算向量的函式')))
