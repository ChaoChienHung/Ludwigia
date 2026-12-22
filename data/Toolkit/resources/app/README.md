# [Project name] app

> (Template note — remove before saving: Put this folder in your repository as `app/`. It works alone, or beside the Experiments template. `Feature`, `StageA`, and `Family` are placeholders: rename them to your own. The code inside is only a tiny runnable example. Python 3.9+, no packages.)

The part that people and agents use. It needs [Python 3.9+; list anything else].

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
├── core/                               # what features share: the pipeline runner and helpers
├── <Feature>/
│   ├── README.md
│   └── pipeline/
│       ├── pipeline.json               # the one pipeline in use
│       ├── nodes/<Stage>/<Family>/<variant>/node.py
│       └── models/<Stage>/<Family>/<variant>/<run>/
├── web/                                # optional showcase
└── tests/
```

- A pipeline lists its steps. `use` is a node, `inputs` are upstream nodes, `run` names the weights, and everything else is a setting:

  ```json
  { "nodes": { "a": { "use": "StageA/Family/baseline" } }, "output": "a" }
  ```

- A node has `run(request, inputs, params, context)`. Shared code is imported as `app.core.<file>`.
- Weights are described in [models/README.md](Feature/pipeline/models/README.md).
- When a second feature needs the same node or model, move it to `core/nodes/` or `core/models/`; features look there after their own folder.
- Features do not import from each other. Split the app only when two products share neither users nor data.

## Changing a pipeline

Each feature has exactly one pipeline, so there is never a question about what is live. To adopt a better one:

1. Show that it is better on a test set that was not used to build it, at an acceptable speed and size.
2. When the owner agrees, **copy** each new `node.py`, with the files it imports, to `<Feature>/pipeline/nodes/`, its weights to `<Feature>/pipeline/models/`, and the new `pipeline.json` over the old one.
3. Run the app on the same cases and confirm that it gives the same results.

## Web showcase

Add `web/` when there is something to show, and call the same pipelines instead of reimplementing them. Start with precomputed results for a few cases, including failures: a static page costs almost nothing to host. Move to in-browser or server inference only when people need to try their own input. Use public or self-made examples only.
