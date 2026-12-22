"""Makes this variant callable from a pipeline. Setting: run (which trained run to use)."""
import json

from .model import predict


def run(request, inputs, params, context):
    answers = json.loads((params['weights'] / 'best.json').read_text(encoding='utf-8'))
    return predict(answers, request['input'])
