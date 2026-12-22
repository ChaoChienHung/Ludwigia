#!/usr/bin/env python3
"""Train and validate on its own: python3 -m Ranking.Affinity.baseline.train --run example [--set example]"""
import argparse
from pathlib import Path

from core.data import load_cases
from core.runs import Run, write_json
from core.scoring import keep, score

from .model import fit, rank


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--run', required=True)
    parser.add_argument('--set', default='example')
    args = parser.parse_args()
    cases, version = load_cases(args.set, 'train')
    run = Run(Path(__file__).resolve().parent / 'runs' / args.run, {'data': {'set': args.set, 'train': version}, 'model': 'affinity counts'})
    counts = fit(cases)
    write_json(run.folder / 'checkpoints/best.json', counts)

    # Judged alone: rank every unseen item, without a recall stage in front.
    cases, version = load_cases(args.set, 'validation')
    outputs = {}
    for case in cases:
        request = case['request']
        unseen = [{'id': i['id']} for i in request['items'] if i['id'] not in request['history']]
        outputs[case['id']] = keep(rank(counts, request, unseen))
    metrics = score(cases, outputs)
    run.save('validation', args.set, {**metrics, 'data': version}, outputs)
    print(f'{run.folder.name}: {metrics}')


if __name__ == '__main__':
    main()
