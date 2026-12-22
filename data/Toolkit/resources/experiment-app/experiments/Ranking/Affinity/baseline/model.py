"""Counts how often a category in the history leads to each category."""


def fit(cases):
    counts = {}
    for case in cases:
        category = {i['id']: i['category'] for i in case['request']['items']}
        for seen in {category[i] for i in case['request']['history']}:
            for item in case['expected']:
                row = counts.setdefault(seen, {})
                row[category[item]] = row.get(category[item], 0) + 1
    return counts


def rank(counts, request, candidates):
    """Order candidate hits by affinity with the history; ties keep their incoming order."""
    category = {i['id']: i['category'] for i in request['items']}
    seen = {category[i] for i in request['history'] if i in category}
    scored = [{'id': c['id'], 'score': sum(counts.get(s, {}).get(category[c['id']], 0) for s in seen)} for c in candidates]
    return sorted(scored, key=lambda c: -c['score'])
