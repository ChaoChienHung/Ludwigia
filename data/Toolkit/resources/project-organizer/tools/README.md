# Tools & Utilities

> This lightweight edition ships as pure Markdown with zero runtime dependencies. Use this directory when you want scripts or utilities that extend `project-organizer/` beyond standalone agent execution.

## Planned / Optional Utilities

| Tool | Purpose | Inputs | Outputs |
| --- | --- | --- | --- |
| `build_dashboard` | Parse YAML frontmatter in `../goals/` and regenerate `../goals/dashboard.md` deterministically | `../goals/**/*.md` | `../goals/dashboard.md` |
| `check_organizer` | Validate frontmatter schema, broken internal links, and stale `in-progress` goals | `../` | Exit code + diagnostic report |
| `sync_external` | Optional bridge for syncing `../facts/` with a knowledge base (e.g., Nexus) or `../model/` with a review system (e.g., Mentorion) | `../facts/`, `../model/` | Sync log / external refs |

## Conventions

- Prefer zero-dependency scripts (e.g., Python stdlib) so the organizer remains portable across repositories.
- Keep scripts idempotent and auditable: never silently overwrite user-authored prose outside clearly marked generated files or sections.
- Document every script's command, inputs, and side effects in this file before relying on it in `../agent/policy.md`.
