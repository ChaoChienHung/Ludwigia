#!/usr/bin/env python3
"""Compare saved runs; the first one is the baseline.

  python3 evaluate.py <set> <baseline> [other ...] [--k 5]
"""
import argparse
import json
import sys
from math import comb
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def first_hit(ranking, expected):
    return next((rank for rank, item in enumerate(ranking, 1) if item in expected), None)


def paired_p(base, other):
    """Exact two-sided McNemar test on hit/miss pairs: (gained, lost, p)."""
    gained = sum(o and not b for b, o in zip(base, other))
    lost = sum(b and not o for b, o in zip(base, other))
    n = gained + lost
    return gained, lost, min(1.0, 2 * sum(comb(n, i) for i in range(min(gained, lost) + 1)) / 2 ** n) if n else 1.0


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('set')
    parser.add_argument('runs', nargs='+', metavar='run')
    parser.add_argument('--k', type=int, default=5)
    args = parser.parse_args()
    cases = json.loads((ROOT / 'data' / args.set / 'cases.json').read_text(encoding='utf-8'))
    groups = list(dict.fromkeys(c['group'] for c in cases))
    print(f'| run | top 1 | top {args.k} | MRR | ' + ' | '.join(f'{g}: top {args.k}' for g in groups) + ' | vs baseline |')
    print('| --- ' * (5 + len(groups)) + '|')
    base = data = None
    for run in args.runs:
        saved = json.loads((ROOT / 'runs' / args.set / f'{run}.json').read_text(encoding='utf-8'))
        data = saved['data'] if data is None else data
        if saved['data'] != data or saved['rankings'].keys() != {c['id'] for c in cases}:
            sys.exit(f'{run} used different cases or data; run it again.')
        ranks = [first_hit(saved['rankings'][c['id']], c['expected']) for c in cases]
        hits = [bool(r) and r <= args.k for r in ranks]
        versus = 'baseline' if base is None else '+{} / -{}, p={:.3f}'.format(*paired_p(base, hits))
        base = hits if base is None else base
        by = [[h for h, c in zip(hits, cases) if c['group'] == g] for g in groups]
        print(f'| {run} | {sum(r == 1 for r in ranks)}/{len(cases)} | {sum(hits)}/{len(cases)} | {sum(1 / r for r in ranks if r) / len(cases):.2f} | '
              + ' | '.join(f'{sum(b)}/{len(b)}' for b in by) + f' | {versus} |')


if __name__ == '__main__':
    main()
