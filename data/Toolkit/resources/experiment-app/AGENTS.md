# AGENTS — [Project name]

> (Template note — remove before saving: If the repository already has an `AGENTS.md`, copy only the rules below into it.)

- **Use the project**: read [app/README.md](app/README.md).
- **Run experiments**: read [experiments/README.md](experiments/README.md), then the `INSIGHT.md` of the family or feature.

## Rules

1. `app/` never imports from `experiments/`. Experiments use `app/core/`, and the `app` baseline uses only the app's own nodes, so what is measured is what ships.
2. `app/<Feature>/pipeline/` holds exactly one DAG. Candidates stay in `experiments/Pipeline/<Feature>/<candidate>/`.
3. Everything about a variant stays in its folder. Variants never import from each other, and a variant with a logged result is frozen: copy it to change it.
4. Change one node per comparison, and record the expectation before running.
5. A method enters `app/` only with a clear gain on a test set that was not used for tuning, at an acceptable speed and size. The owner decides; copy it, and leave the variant in place.
6. Changing a node or shared code in `app/` means rerunning the `app` baseline.
7. Weights, private data, and caches never go into git. If the data is private, neither do runs.
8. Ask before downloading models or datasets; state the source and size.

## Checks

```sh
python3 -m unittest discover -s app/tests
python3 -m unittest discover -s experiments -t experiments
```
