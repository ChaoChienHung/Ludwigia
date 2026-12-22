# Pipeline

Connects variants from the stages and judges the final result. A stage can improve without changing what the user sees; this is where that shows. No model code lives here, and nothing is trained here.

- **Input**: the request.
- **Output**: what the feature returns.
- **Judged by**: the final result, compared with `app`, the pipeline in use.

| Feature | Description |
| --- | --- |
| [`Recommend/`](Recommend/README.md) | Suggest items the user has not seen |
