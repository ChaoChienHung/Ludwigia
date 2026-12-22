# [Project name] app

The part that can be used directly. It needs [Python 3.9+; list anything else].

```sh
python3 cli.py <feature> <request.json>     # use - to read the request from stdin
```

| Feature | Request | Result |
| --- | --- | --- |
| `recommend` | `{"history": [item ids], "items": [{"id", "category", "popularity"}]}` | `[{"id", "score"}]`, best first |

## Files

- `pipelines/<feature>.json`: the DAG in use.
- `nodes/<stage>/<node>.py`: one file per node, with `run(request, inputs, params, context)`.
- `core/`: the DAG runner and code shared by nodes.
- `models/`: released models; see [models/README.md](models/README.md).

## Web showcase

Add `web/` when there is something to show, and call the same pipelines instead of reimplementing them. Start with precomputed results for a few cases, including failures: a static page costs almost nothing to host. Move to in-browser or server inference only when people need to try their own input. Use public or self-made examples only.
