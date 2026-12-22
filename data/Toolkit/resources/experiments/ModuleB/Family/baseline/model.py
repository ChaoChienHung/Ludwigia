"""Remembers the most common answer for each input."""
from collections import Counter


def fit(cases):
    seen = {}
    for case in cases:
        seen.setdefault(case['request']['input'].strip().lower(), Counter())[case['expected']] += 1
    return {text: answers.most_common(1)[0][0] for text, answers in seen.items()}


def predict(answers, text):
    """Return the learned answer, or None for an input that was not in the training set."""
    return answers.get(text.strip().lower())
