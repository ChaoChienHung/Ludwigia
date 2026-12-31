# Experiments

> (Template note — remove before saving: Experiment Framework is self-contained. Use it as a project of its own, or as `experiments/` in an existing repository, where it pairs with App Framework. `ModuleA`, `ModuleB`, `Family`, and `Feature` are placeholders: rename them to your own, such as `Retrieval/BM25/` and `Pipeline/Search/`. The code inside is only a tiny runnable example. Python 3.9+, no packages.)

Compare methods on the same cases with the same scoring.

```text
experiments/
├── core/                       # datasets, run layout, scoring, comparison
├── <Module>/                   # one part of the work; may have its own core/
│   └── <Family>/               # one method: README, INSIGHT, Experiment-log
│       └── <variant>/          # one implementation: code, node.py, tests/, runs/
├── Pipeline/                   # whole pipelines, laid out like a module
│   ├── core/runner.py          # runs a pipeline
│   └── <Feature>/              # README, INSIGHT, Experiment-log
│       └── <candidate>/        # pipeline.json, README, runs/
└── data/<set>/{train,validation,test}.json
```

Capitalized folders are what you study; lowercase ones are shared tools. Add an `INSIGHT.md` at any level that has findings of its own.

- **Module**: one part of the work, whose variants can replace each other. Modules can follow each other or run side by side; each `pipeline.json` decides how they connect.
- **Feature**: something a user asks for.

## Try the example

Run every command in this folder.

```sh
python3 -m ModuleB.Family.baseline.train --run example
python3 -m Pipeline.run Feature baseline example
python3 -m Pipeline.run Feature candidate example
python3 -m core.compare example Pipeline/Feature/baseline/runs/main Pipeline/Feature/candidate/runs/main
python3 -m unittest discover -s . -t .
```

The few example cases only show how the tools work; they cannot support a conclusion.

## Variants

`<Module>/<Family>/<variant>/` holds everything about one implementation.

- Variants do not import from each other. Shared code goes in `core/` or `<Module>/core/`.
- Use a new run for new settings. Copy the variant to change its behavior: once a logged result depends on it, it is frozen.
- `node.py` makes a variant callable from a pipeline, with `run(request, inputs, params, context)`. A method without training may consist of `node.py` alone.
- A node imports only the files beside it and installed packages, so it can be copied into an app. Shared helpers in `app/core/` are also fine once there is an app.
- Packages a variant needs go in its own `requirements.txt`.
- Each folder that contains tests needs an `__init__.py`, or test discovery skips it without warning.

## Pipelines

`Pipeline/<Feature>/<candidate>/` connects variants, to see whether the final result improves. It holds no model code and trains nothing:

```json
{
  "nodes": {
    "a": { "use": "ModuleA/Family/baseline" },
    "b": { "use": "ModuleB/Family/baseline", "run": "example" },
    "c": { "use": "ModuleC/Family/baseline", "inputs": ["a", "b"] }
  },
  "output": "c"
}
```

```text
ModuleA ─┐
         ├─> ModuleC
ModuleB ─┘
```

- `use` is a variant, `run` is one of its trained runs, and `inputs` are upstream nodes. Everything else is a setting.
- Nodes that do not list each other in `inputs` are parallel branches, and a node with several `inputs` joins them. The runner still runs one node at a time.
- Agree on one output format per module, so its variants are interchangeable.
- To judge a single node, add `--output <node>`.
- A node's result is reused while its code, settings, run name, upstream, request, and data stay the same. Never change the weights of an existing run; train a new one. Random nodes need a fixed `seed`.
- Loops belong inside one node; a pipeline has no cycles.

## Runs

Variants and pipelines share one layout, so `core.compare` accepts both:

```text
runs/<run>/
├── settings.json            what this run is
├── events.log               what happened
├── train/  checkpoints/     training only; not in git
├── validation/<set>/        metrics.json, outputs.json
└── test/<set>/              same files, written once
```

Reopening a run with different settings is refused. For long training, extend `core/runs.py` with resumable checkpoints that also save the random state.

## Datasets and scoring

`data/<set>/<split>.json` is a list of `{"id", "group", "request", "expected"}`. Load a corpus or catalog shared by all cases in `load_context()` in `core/data.py`.

- **train** and **validation** are for building and choosing. **test** (`--split test`) is run once per final candidate; after you change something because of its results, treat it as validation.
- [Metric: what counts as solved.] The example uses accuracy. For another task, replace `core/scoring.py`; nothing else knows how results are judged.
- The comparison counts cases gained and lost against the first run, with an exact McNemar test. With few cases, "not significant" does not mean "equally good". For trained models, repeat with several seeds before claiming a gain.

## With an app

When an `app/` folder sits beside this one:

- Experiments use the app's own runner, `app/core/runner.py`. You can then delete `Pipeline/core/runner.py` and the fallback import in `Pipeline/run.py`.
- The candidate name `app` means the pipeline in use. It runs with only the app's nodes and models, so it measures what ships. Use it as the baseline.
- Propose a candidate only when it is better on a test set that was not used to build it, at an acceptable speed and size. The owner decides.
- To adopt a candidate, copy its files as described in the app's README. The app names each node after its module, without family and variant, because it holds only the chosen one. Then run `app` again and confirm that it scores the same.

## In an existing repository

If modules already sit at the repository root, leave them there: the root then plays the part of `experiments/`. Do not move folders that logs, checkpoints, or job scripts refer to. Add `Pipeline/`, and a `node.py` in each variant a pipeline needs.
