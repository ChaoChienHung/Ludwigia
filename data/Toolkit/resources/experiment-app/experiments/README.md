# Experiments

Compare methods on the same cases with the same scoring. Results are recorded in [Experiment-log.md](Experiment-log.md); conclusions that hold beyond one run go to [INSIGHT.md](INSIGHT.md).

## Run and compare

Run these in `experiments/`. The DAG name `app` means the one the app uses now, which is the baseline.

```sh
python3 run.py <feature> <dag> <set>
python3 run.py <feature> <dag> <set> --output <node>    # judge one node on its own
python3 evaluate.py <set> <baseline run> <other run> --k 5
```

Runs are saved to `runs/<set>/<feature>/<dag>[@node].json`.

## Pipelines and nodes

```json
{
  "nodes": {
    "recall": { "use": "recall/popular", "depth": 50 },
    "rank": { "use": "ranking/category", "inputs": ["recall"] }
  },
  "output": "rank"
}
```

- `use` points to `nodes/<stage>/<node>.py`, here or in `app/`. `inputs` are upstream nodes. Everything else is that node's settings.
- Agree on one output format per stage, so its nodes are interchangeable. The example uses `[{"id", "score"}]`, best first.
- A node's result is reused while its code, settings, upstream, request, data fingerprint, and the shared code in `app/core/` stay the same. Random nodes need a fixed `seed` in their settings. Delete `cache/` after replacing weights under the same name.
- If a corpus or catalog is too large to put in every request, load it in `load_context()` in `run.py` and return a fingerprint of it.

## Training methods

When a node needs a trained model, keep the training code in `methods/<stage>/<method>/<variant>/`, with its own `Experiment-log.md`, `INSIGHT.md`, and `runs/`. Variants do not import from each other, and a variant is frozen once a logged result depends on it: copy it to change it. The node only loads the finished model and runs it.

## Datasets

`data/<set>/cases.json` is a list of `{"id", "group", "request", "expected"}`, where `expected` lists the correct ids.

- **dev**: for building and tuning.
- **test**: run once, for the final candidate. After you change something because of its results, it is a dev set.

## Scoring

- Main metric: cases with a correct id in the top k. Also reported: top 1, MRR, and top k per group.
- The last column counts cases gained and lost against the baseline, with an exact McNemar test. With few cases, "not significant" does not mean "equally good".
- Compare the final stage as a whole pipeline, and compare rankers on the same recall results.
- [Replace these metrics if the task is not ranking.]
