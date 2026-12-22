"""Example ranking node: items from categories the user already likes come first."""


def run(request, inputs, params, context):
    category = {i['id']: i['category'] for i in request['items']}
    liked = {category[i] for i in request['history'] if i in category}
    return sorted(inputs[0], key=lambda i: (category[i['id']] not in liked, -i['score']))
