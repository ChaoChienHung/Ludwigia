# [Project name] app

> (Template note — remove before saving: App Framework is self-contained. Use it as a project of its own, or as `app/` in an existing repository, where it pairs with Experiment Framework. `Feature` and `ModuleA` are placeholders: rename them to your own. The code inside is only a tiny runnable example. Python 3.9+, no packages.)

The part that people and agents use. It runs methods that were already chosen: training, experiments, and comparisons happen outside this folder. It needs [Python 3.9+; list anything else].

```sh
python3 cli.py <Feature> <request.json>     # use - to read the request from stdin
python3 cli.py Feature example-request.json
python3 -m unittest discover -s tests
```

| Feature | Description |
| --- | --- |
| [`Feature`](Feature/README.md) | [What the user asks for] |

## Files

```text
app/
├── cli.py                              # run any feature on a JSON request
├── core/                               # what features share: runner.py and helpers
├── models/<name>/                      # weights, shared by all features
├── <Feature>/
│   ├── README.md
│   ├── pipeline.json                   # the one pipeline in use: which nodes, and how they connect
│   └── nodes/<name>/node.py            # one folder per module
├── web/                                # optional showcase
└── tests/
```

- `pipeline.json` lists the nodes and how they connect, and `core/runner.py` carries them out; it is the same for every feature. `use` is a node, `inputs` are upstream nodes (none means it starts from the request, several means it joins branches), `run` names a folder in `models/`, and everything else is a setting:

  ```json
  { "nodes": { "a": { "use": "ModuleA" } }, "output": "a" }
  ```

- Name a node after what it does, such as `Retrieval` or `Ranking`. The app holds only the chosen method, so it needs no families or variants; where a node came from is noted in the feature's README.
- A node has `run(request, inputs, params, context)`. Shared code is imported as `app.core.<file>`.
- Weights are described in [models/README.md](models/README.md).
- When a second feature needs the same node, move it to `core/nodes/`; features look there after their own `nodes/`.
- Features do not import from each other. Split the app only when two products share neither users nor data.

## Changing a pipeline

Each feature has exactly one pipeline, so there is never a question about what is live. Choosing a better one is not done here. Once the owner has chosen it:

1. **Copy** each new `node.py`, with the files it imports, to `<Feature>/nodes/<name>/`, and its weights to `models/<name>/`. Copy the new `pipeline.json` over the old one, and change `use` and `run` to these names.
2. Run the app on the same cases and confirm that it gives the same results.

## Web showcase

Add `web/` when there is something to show, and call the same pipelines instead of reimplementing them. Start with precomputed results for a few cases, including failures: a static page costs almost nothing to host. Move to in-browser or server inference only when people need to try their own input. Use public or self-made examples only.
