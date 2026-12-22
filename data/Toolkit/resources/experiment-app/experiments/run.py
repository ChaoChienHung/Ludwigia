#!/usr/bin/env python3
"""Run one DAG on every case of a dataset and save the rankings.

  python3 run.py <feature> <dag> <set> [--output node]

The DAG name "app" is the one the app uses; others are pipelines/<feature>/<dag>.json.
"""
import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
APP = ROOT.parent / 'app'
sys.path.insert(0, str(APP))
from core.pipeline import APP_NODES, PipelineError, Runner, load  # noqa: E402


def load_context(name):
    """Load data shared by all cases, such as a corpus. Return it with a fingerprint of its version."""
    return {'models': ROOT / 'models'}, ''


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('feature')
    parser.add_argument('dag')
    parser.add_argument('set')
    parser.add_argument('--output', metavar='node', help='stop at this node and save its result')
    args = parser.parse_args()
    try:
        dag = load(APP / f'pipelines/{args.feature}.json' if args.dag == 'app' else ROOT / f'pipelines/{args.feature}/{args.dag}.json')
        cases = load(ROOT / 'data' / args.set / 'cases.json')
        context, fingerprint = load_context(args.set)
        runner = Runner([APP_NODES, ROOT / 'nodes'], cache=ROOT / 'cache')
        rankings = {c['id']: [hit['id'] for hit in runner.run(dag, c['request'], context, args.output, fingerprint)] for c in cases}
    except PipelineError as error:
        sys.exit(str(error))
    name = f"{args.feature}/{args.dag}{'@' + args.output if args.output else ''}"
    path = ROOT / 'runs' / args.set / f'{name}.json'
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps({'dag': dag, 'output': args.output or dag['output'], 'data': fingerprint, 'rankings': rankings},
                               ensure_ascii=False, indent=1), encoding='utf-8')
    print(f'{name}: {len(cases)} cases')


if __name__ == '__main__':
    main()
