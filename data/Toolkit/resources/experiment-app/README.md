# [Project name]

> (Template note — remove before saving: This starter gives one repository two sides: `experiments/` to compare methods and `app/` to use the chosen one. The small recommender inside is only a runnable example; replace its nodes, pipelines, and data with your own. It needs Python 3.9+ and no packages.)

[One sentence: what this project lets someone do.]

| Folder | Purpose |
| --- | --- |
| [`app/`](app/README.md) | What people and agents use: the selected pipelines and models, a command line, and an optional web demo |
| [`experiments/`](experiments/README.md) | Compare methods: candidate pipelines, datasets, runs, and conclusions |

```text
.
├── AGENTS.md
├── app/
│   ├── cli.py                    # run any feature on a JSON request
│   ├── core/pipeline.py          # runs a DAG; shared with experiments
│   ├── nodes/<stage>/<node>.py   # nodes the app uses
│   ├── pipelines/<feature>.json  # exactly one selected DAG per feature
│   ├── models/<stage>/<name>/    # released weights + release.json
│   ├── web/                      # optional showcase
│   └── tests/
└── experiments/
    ├── pipelines/<feature>/<candidate>.json
    ├── nodes/<stage>/<node>.py   # nodes not adopted yet
    ├── methods/<stage>/<method>/<variant>/   # training code, when a node needs a trained model
    ├── data/  runs/  cache/  models/         # not in git, except data/example/
    ├── run.py  evaluate.py
    ├── Experiment-log.md  INSIGHT.md
    └── tests/
```

## Ideas

- **Feature**: something a user asks for, such as `recommend` or `search`. One app can have several.
- **Stage**: one step of a feature, such as recall, ranking, or generation. Tasks that run side by side are separate features, not stages.
- **Node**: one way to do a stage.
- **DAG**: which nodes a feature uses and how data flows between them. Swapping a method or model is a one-line change.

Experiments may hold many DAGs per feature. The app holds one, so there is never a question about what is live.

## Try the example

```sh
python3 app/cli.py recommend app/example-request.json
cd experiments
python3 run.py recommend app example
python3 run.py recommend by-category example
python3 evaluate.py example recommend/app recommend/by-category --k 1
```

The four example cases only show how the tools work; they are far too few to support a conclusion.

## From experiment to app

1. Write the expected result in `Experiment-log.md`.
2. Copy a DAG in `experiments/pipelines/<feature>/` and change **one node**.
3. Compare it with `app` on a dev set. Use `--output <node>` to judge a single node.
4. Better on its own is not enough: check that the whole pipeline improves too.
5. Run the final candidate once on a test set nobody has tuned on.
6. When the owner agrees, move its nodes into `app/nodes/`, its weights and `release.json` into `app/models/`, and its DAG over `app/pipelines/<feature>.json`.
7. Run `app` again and confirm the scores match the candidate's.

## Adopting this in an existing repository

- Do not move folders that logs, checkpoints, or job scripts refer to. Keep them, and add only `app/`, `experiments/run.py`, and pipelines that point at what already exists.
- Split `app/` into `apps/<name>/` only when two products share neither users nor data.
- Choosing a path per request (routing) is itself a method. Add a router node only after an experiment shows it beats the best fixed DAG.
- Loops, such as "search again if nothing was found", belong inside one node. The DAG itself has no cycles.
