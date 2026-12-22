# Recommend: popular-affinity

| Step | Variant | Trained run |
| --- | --- | --- |
| Recall | [`Recall/Popular/baseline`](../../../Recall/Popular/baseline/README.md) | — |
| Ranking | [`Ranking/Affinity/baseline`](../../../Ranking/Affinity/baseline/README.md) | `example` |

- **Changed from `app`**: adds the ranking step.
- **Run**: train the ranking run first, then in `experiments/` run `python3 -m Pipeline.run Recommend popular-affinity <set>`.
