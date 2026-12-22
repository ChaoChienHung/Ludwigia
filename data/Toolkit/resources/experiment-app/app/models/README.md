# Released models

One folder per model: `models/<stage>/<name>/`. Weights go in `weights/`, which git ignores; `release.json` is committed so the origin stays traceable.

```json
{
  "name": "[model name]",
  "version": "[version]",
  "stage": "[stage]",
  "source_run": "[run directory or ID]",
  "source_commit": "[commit]",
  "data": "[dataset, version, split]",
  "metrics": { "[metric on the test set]": 0.0 },
  "weights": { "file": "[file name]", "sha256": "[hash]", "download": "[where to get it]" },
  "license": "[license of the weights and training data]",
  "limits": "[inputs it was not tested on, known failures]"
}
```

A node reads its model from `context["models"]`, using the name in its DAG settings.
