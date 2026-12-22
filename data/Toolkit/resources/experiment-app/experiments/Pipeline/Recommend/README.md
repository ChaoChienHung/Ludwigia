# Recommend

> (Template note — remove with the example: A feature works like a model family. Each candidate pipeline is a variant with its own `pipeline.json` and `runs/`; `Experiment-log.md` and `INSIGHT.md` sit here.)

Suggests items the user has not seen. Input: `{"history", "items"}`. Output: `[{"id", "score"}]`, best first.

| Candidate | Status | Pipeline |
| --- | --- | --- |
| `app` | **In use**, and the baseline | Popular |
| [`popular-affinity/`](popular-affinity/README.md) | Example | Popular → Affinity |
