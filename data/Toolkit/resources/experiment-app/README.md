# [Project name]

> (Template note — remove before saving: This starter gives one repository two sides: `experiments/` to compare methods and `app/` to use the chosen one. The small recommender inside is only a runnable example; replace it with your own stages. It needs Python 3.9+ and no packages.)

[One sentence: what this project lets someone do.]

| Folder | Purpose |
| --- | --- |
| [`app/`](app/README.md) | What people and agents use: the selected pipelines and models, a command line, and an optional web demo |
| [`experiments/`](experiments/README.md) | Compare methods: variants, candidate pipelines, runs, and conclusions |

```text
.
├── AGENTS.md
├── app/
│   ├── cli.py                                  # run any feature on a JSON request
│   ├── core/                                   # pipeline runner; nodes and models shared by features
│   ├── <Feature>/                              # e.g. Recommend; one folder per feature
│   │   ├── README.md
│   │   └── pipeline/
│   │       ├── pipeline.json                   # exactly one selected pipeline
│   │       ├── nodes/<Stage>/<Family>/<variant>/       # adopted nodes
│   │       └── models/<Stage>/<Family>/<variant>/<run>/   # adopted weights
│   ├── web/                                    # optional showcase
│   └── tests/
└── experiments/
    ├── core/                                   # datasets, run layout, scoring, comparison
    ├── <Stage>/                                # e.g. Recall, Ranking; may have its own core/
    │   └── <Family>/                           # README, INSIGHT, Experiment-log
    │       └── <variant>/                      # everything about one implementation
    │           ├── model.py  train.py  node.py  tests/
    │           └── runs/<run>/
    ├── Pipeline/                               # whole pipelines, laid out like a stage
    │   └── <Feature>/                          # README, INSIGHT, Experiment-log
    │       └── <candidate>/                    # pipeline.json and runs/<run>/
    └── data/<set>/{train,validation,test}.json
```

Capitalized folders in `experiments/` are what you study; lowercase ones are shared tools.

## Ideas

- **Stage**: one step, such as recall, ranking, or generation. Tasks that run side by side are separate features, not stages.
- **Family and variant**: a method, and one implementation of it. A variant holds its own code, tests, and runs, so it can be studied alone.
- **Pipeline**: a DAG that says which variants a feature uses and how data flows between them. It is organized like a variant, because it is also something you run and compare.
- **Feature**: something a user asks for, such as `Recommend` or `Search`. One app can have several.

Experiments may hold many pipelines per feature. The app holds one, so there is never a question about what is live.

## Try the example

```sh
python3 app/cli.py Recommend app/example-request.json
cd experiments
python3 -m Ranking.Affinity.baseline.train --run example
python3 -m Pipeline.run Recommend app example
python3 -m Pipeline.run Recommend popular-affinity example
python3 -m core.compare example Pipeline/Recommend/app/runs/main Pipeline/Recommend/popular-affinity/runs/main
```

The few example cases only show how the tools work; they cannot support a conclusion.

## From experiment to app

1. Write the expected result in the family's or feature's `Experiment-log.md`.
2. Build and judge the variant on its own.
3. Copy a candidate pipeline and change **one node** to use it. Better alone is not enough: the whole pipeline must improve too.
4. Compare with `app` on validation.
5. Run the final candidate once with `--split test`.
6. When the owner agrees, **copy** the variant's `node.py` and the files it imports to `app/<Feature>/pipeline/nodes/`, its weights to `app/<Feature>/pipeline/models/`, and the candidate's `pipeline.json` over `app/<Feature>/pipeline/pipeline.json`. The variant in `experiments/` stays as it was.
7. Run `app` again and confirm it scores the same as the candidate.

## Adopting this in an existing repository

- If stages already sit at the repository root, leave them there: the root then plays the part of `experiments/`. Do not move folders that logs, checkpoints, or job scripts refer to. Add `app/`, `Pipeline/`, and a `node.py` in each variant a pipeline needs.
- Split `app/` into `apps/<name>/` only when two products share neither users nor data.
- Choosing a path per request (routing) is itself a method. Add a router node only after an experiment shows it beats the best fixed pipeline.
- Loops, such as "search again if nothing was found", belong inside one node. The DAG itself has no cycles.
