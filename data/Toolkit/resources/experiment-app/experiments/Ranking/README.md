# Ranking

Reorders the candidates from recall.

- **Input**: the request and one candidate list.
- **Output**: the same items as `[{"id", "score"}]`, best first.
- **Judged by**: how high a correct item is. Compare rankers on the same candidates.

| Family | Description |
| --- | --- |
| [`Affinity/`](Affinity/README.md) | Uses which categories tend to follow each other |
