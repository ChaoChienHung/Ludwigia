# Tools & Utilities

> Scripts for `project-organizer/`. They need Python 3.9 or later and no packages.

## Dashboard

```bash
python3 project-organizer/tools/dashboard.py
python3 project-organizer/tools/dashboard.py launch-beta
python3 project-organizer/tools/dashboard.py --write
```

Reads every `goal.md`, `UNKNOWN.md`, and `facts/index.md` under `goals/`, plus `TODO.md` and `REVIEW.md` in the repository root, and prints a Markdown dashboard. A task belongs to a goal when it has a `Goal` line with the goal's id; with a goal id, only that goal's tasks are shown. With `--write`, it saves the full dashboard to `project-organizer/dashboard.md` instead, and refuses to replace a file it didn't generate. Questions with an `Answer` are listed separately until an agent settles them, and so are finished tasks that wait for the user. `goal-template/` is skipped.

## Planned / Optional Utilities

| Tool | Purpose | Inputs | Outputs |
| --- | --- | --- | --- |
| `sync_external` | Optional bridge for syncing `../facts/` with a knowledge base (e.g., Nexus) or `../user/` with a review system (e.g., Mentorion) | `../facts/`, `../user/` | Sync log / external refs |

## Conventions

- Prefer zero-dependency scripts (e.g., Python stdlib) so the organizer remains portable across repositories.
- Keep scripts idempotent and auditable: never silently overwrite user-authored prose outside clearly marked generated files or sections.
- Document every script's command, inputs, and side effects in this file before relying on it in `../agent/policy.md`.
