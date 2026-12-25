#!/usr/bin/env python3
"""TF-IDF 搜尋：用餘弦相似度比較問題和段落。離線執行，只用標準函式庫。

    python3 tfidf_search.py "負採樣" "negative sampling" --in docs notes
"""
import math
import sys
from collections import Counter

from search_text import query_terms, ranked, run_cli, term_counts


class TFIDF:
    def __init__(self, sections):
        counts = {s['id']: term_counts(s) for s in sections}
        having = Counter(term for c in counts.values() for term in c)
        self.idf = {term: math.log((len(counts) + 1) / (n + 1)) + 1 for term, n in having.items()}
        self.vectors = {i: self.vector(c) for i, c in counts.items()}

    def vector(self, counts):
        """長度為 1 的向量，所以長短段落可以直接比較。沒看過的詞略過。"""
        raw = {t: (1 + math.log(n)) * self.idf[t] for t, n in counts.items() if t in self.idf}
        length = math.sqrt(sum(v * v for v in raw.values())) or 1
        return {t: v / length for t, v in raw.items()}

    def search(self, query):
        wanted = self.vector(Counter(query_terms(query)))
        return ranked({i: sum(v * vector[t] for t, v in wanted.items() if t in vector) for i, vector in self.vectors.items()})

    def similar(self, section_id):
        """和指定段落最像的其他段落，可以用來做「相關文章」。"""
        base = self.vectors[section_id]
        return ranked({i: sum(v * vector[t] for t, v in base.items() if t in vector)
                       for i, vector in self.vectors.items() if i != section_id})


if __name__ == '__main__':
    sys.exit(run_cli(__file__, 'TF-IDF 搜尋', lambda sections, args: TFIDF(sections)))
