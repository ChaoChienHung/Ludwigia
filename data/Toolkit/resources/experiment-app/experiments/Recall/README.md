# Recall

> (Template note — remove with the example: A stage README says what the stage receives and returns, and lists its families. Findings that hold across families go to `INSIGHT.md` beside it. Code shared by its families goes in `core/`.)

Finds candidate items for a user.

- **Input**: the request.
- **Output**: `[{"id", "score"}]`, best first.
- **Judged by**: whether a correct item is among the candidates.

| Family | Description |
| --- | --- |
| [`Popular/`](Popular/README.md) | Popular items the user has not seen |
