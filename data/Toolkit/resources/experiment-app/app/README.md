# [Project name] app

The part that can be used directly. It needs [Python 3.9+; list anything else].

```sh
python3 cli.py <Feature> <request.json>     # use - to read the request from stdin
```

| Feature | Description |
| --- | --- |
| [`Recommend`](Recommend/README.md) | Suggest items the user has not seen |

## Files

- `<Feature>/`: one feature, with its README and its own `pipeline/`.
  - `pipeline/pipeline.json`: the pipeline in use. There is only one per feature.
  - `pipeline/nodes/<Stage>/<Family>/<variant>/node.py`: adopted nodes, with `run(request, inputs, params, context)`.
  - `pipeline/models/`: adopted weights; see [the format](Recommend/pipeline/models/README.md).
- `core/`: what features share: the pipeline runner and helpers. When a second feature needs the same node or model, move it to `core/nodes/` or `core/models/`; features look there after their own folder.

Features do not import from each other.

## Web showcase

Add `web/` when there is something to show, and call the same pipelines instead of reimplementing them. Start with precomputed results for a few cases, including failures: a static page costs almost nothing to host. Move to in-browser or server inference only when people need to try their own input. Use public or self-made examples only.
