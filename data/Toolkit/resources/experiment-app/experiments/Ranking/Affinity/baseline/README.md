# Affinity: baseline

Counts how often a category in the history led to each category, then ranks candidates by that count.

- **Train**: in `experiments/`, run `python3 -m Ranking.Affinity.baseline.train --run <run>`.
- **Settings**: `run`, the trained run to use.
- **Files**: `model.py` (fit and rank), `train.py`, `node.py`, `tests/`.
- **Differences from the source method**: [list them when reproducing a paper]
