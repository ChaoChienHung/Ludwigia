# Models

Weights used by the app. Features that use the same run share one copy.

One folder per adopted run: `models/<Stage>/<Family>/<variant>/<run>/`, holding that run's weights. Git ignores everything in it except `release.json`, which keeps the origin traceable.

```json
{
  "source_run": "[where it was trained]",
  "source_commit": "[commit]",
  "data": "[dataset, version, split]",
  "metrics": { "[metric on the test set]": 0.0 },
  "weights": { "file": "[file name]", "sha256": "[hash]", "download": "[where to get it]" },
  "license": "[license of the weights and training data]",
  "limits": "[inputs it was not tested on, known failures]"
}
```

A node whose settings contain `"run": "<run>"` finds this folder in `params["weights"]`.
