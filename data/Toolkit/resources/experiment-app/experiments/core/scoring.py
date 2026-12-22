"""How results are judged. This is the only file to replace when the task is not ranking.

  keep(result)           what to save of a pipeline's result for one case
  correct(case, output)  whether that case counts as solved; used for the paired test
  score(cases, outputs)  metrics to report; core.compare shows the top-level numbers
"""
K = 1  # how many top results count; raise it for longer lists


def keep(result):
    return [hit['id'] for hit in result]


def first_hit(output, expected):
    return next((rank for rank, item in enumerate(output, 1) if item in expected), None)


def correct(case, output):
    return any(item in case['expected'] for item in output[:K])


def score(cases, outputs):
    ranks = [first_hit(outputs[c['id']], c['expected']) for c in cases]
    return {f'top{K}': sum(correct(c, outputs[c['id']]) for c in cases) / len(cases), 'mrr': sum(1 / r for r in ranks if r) / len(cases)}
