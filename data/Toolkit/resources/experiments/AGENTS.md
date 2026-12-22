# AGENTS — Experiments

Read [README.md](README.md), then the `INSIGHT.md` of the family or feature you will work on.

1. Write the expected result in `Experiment-log.md` before running.
2. Everything about a variant stays in its folder. Variants never import from each other.
3. A variant with a logged result is frozen: copy it to change it.
4. Change one node per comparison. A better module is not enough; the whole pipeline must improve too.
5. Choose on validation, and run `--split test` once for the final candidate.
6. Weights, private data, and caches never go into git. If the data is private, neither do runs.
7. Ask before downloading models or datasets; state the source and size.
