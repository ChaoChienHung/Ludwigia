"""Example node: tidy the input. Nothing to train."""


def run(request, inputs, params, context):
    return request['input'].strip().lower()
