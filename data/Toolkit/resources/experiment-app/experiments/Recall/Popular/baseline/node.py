"""Example recall node: popular items the user has not seen. Setting: depth."""


def run(request, inputs, params, context):
    seen = set(request['history'])
    items = [{'id': i['id'], 'score': i['popularity']} for i in request['items'] if i['id'] not in seen]
    return sorted(items, key=lambda i: -i['score'])[:params.get('depth', 50)]
