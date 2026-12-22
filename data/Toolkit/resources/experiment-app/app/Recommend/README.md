# Recommend

> (Template note — remove with the example: One folder per feature. Code only this feature needs, such as input checks or formatting, also goes here.)

Suggests items the user has not seen.

- **Request**: `{"history": [item ids], "items": [{"id", "category", "popularity"}]}`
- **Result**: `[{"id", "score"}]`, best first
- **Pipeline**: Popular ([pipeline.json](pipeline/pipeline.json))
- **Adopted from**: [run folder in `experiments/Pipeline/Recommend/`, date, and score]
