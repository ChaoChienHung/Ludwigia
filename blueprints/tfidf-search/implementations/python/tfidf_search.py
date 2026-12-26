#!/usr/bin/env python3
"""TF-IDF search: compare a question with sections by cosine similarity. Offline, standard library only.

    python3 tfidf_search.py "negative sampling" "hard negatives" --in docs notes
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
        """A vector of length 1, so long and short sections compare directly. Unknown words are ignored."""
        raw = {t: (1 + math.log(n)) * self.idf[t] for t, n in counts.items() if t in self.idf}
        length = math.sqrt(sum(v * v for v in raw.values())) or 1
        return {t: v / length for t, v in raw.items()}

    def search(self, query):
        wanted = self.vector(Counter(query_terms(query)))
        return ranked({i: sum(v * vector[t] for t, v in wanted.items() if t in vector) for i, vector in self.vectors.items()})

    def similar(self, section_id):
        """The other sections most like the given one, for example for "related articles"."""
        base = self.vectors[section_id]
        return ranked({i: sum(v * vector[t] for t, v in base.items() if t in vector)
                       for i, vector in self.vectors.items() if i != section_id})


if __name__ == '__main__':
    sys.exit(run_cli(__file__, 'TF-IDF search', lambda sections, args: TFIDF(sections)))
