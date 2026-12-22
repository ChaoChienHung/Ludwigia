#!/usr/bin/env python3
"""Train and validate on its own: python3 -m StageB.Family.baseline.train --run example [--set example]"""
import argparse
from pathlib import Path

from core.data import load_cases
from core.runs import Run, write_json
from core.scoring import keep, score

from .model import fit, predict


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--run', required=True)
    parser.add_argument('--set', default='example')
    args = parser.parse_args()
    cases, version = load_cases(args.set, 'train')
    run = Run(Path(__file__).resolve().parent / 'runs' / args.run, {'data': {'set': args.set, 'train': version}, 'model': 'most common answer'})
    answers = fit(cases)
    write_json(run.folder / 'checkpoints/best.json', answers)

    # Judged alone, on inputs tidied the way the stage before it would.
    cases, version = load_cases(args.set, 'validation')
    outputs = {c['id']: keep(predict(answers, c['request']['input'].strip().lower())) for c in cases}
    metrics = score(cases, outputs)
    run.save('validation', args.set, {**metrics, 'data': version}, outputs)
    print(f'{run.folder.name}: {metrics}')


if __name__ == '__main__':
    main()
