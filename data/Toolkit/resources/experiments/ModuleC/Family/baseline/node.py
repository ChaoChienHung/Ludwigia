"""Example node: join two branches. Nothing to train."""


def run(request, inputs, params, context):
    tidied, learned = inputs
    return tidied if learned is None else learned
