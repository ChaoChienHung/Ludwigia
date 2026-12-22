#!/usr/bin/env python3
"""Run one feature on a JSON request: python3 cli.py <feature> <request.json or ->"""
import argparse
import json
import sys
from pathlib import Path

from core.pipeline import PipelineError, Runner, load

ROOT = Path(__file__).resolve().parent


def main():
    features = sorted(p.stem for p in (ROOT / 'pipelines').glob('*.json'))
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('feature', choices=features)
    parser.add_argument('request', help='JSON file, or - for stdin')
    args = parser.parse_args()
    try:
        request = json.load(sys.stdin) if args.request == '-' else load(args.request)
        result = Runner().run(load(ROOT / 'pipelines' / f'{args.feature}.json'), request, {'models': ROOT / 'models'})
    except (PipelineError, json.JSONDecodeError) as error:
        print(error, file=sys.stderr)
        return 2
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0


if __name__ == '__main__':
    sys.exit(main())
