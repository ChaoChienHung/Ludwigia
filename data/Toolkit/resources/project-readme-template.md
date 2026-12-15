# [Project name]

> (Template note — remove before saving `README.md`: Replace bracketed placeholders with project-specific facts. Delete sections that do not apply. Keep this root README scannable — put step-by-step procedures in `docs/workflows/`, judgment guides in `docs/guide/`, and exact contracts in `docs/specs/` or `docs/rules/` rather than growing a single monolithic file. Sections marked `<!-- optional -->` may be deleted.)

[One or two sentences describing what the project is, who it serves, and its core architecture.]

## Related

- `AGENTS.md`: agent instructions and repo-wide non-regression invariants.
- `docs/`: contracts, procedures, guides, and implementation notes; enter through `docs/README.md`.
- `skills/`: portable task procedures (`skills/*/SKILL.md`). <!-- optional: delete if the project has no skills -->

## Quick start

1. Install [requirements, e.g., Python 3.11+ / Node 20+].
2. Run `[local server or dev command]`.
3. Open [local URL or entry point].

## Terminology

Shared vocabulary for humans and agents (keep exact schemas in `docs/specs/`):

- **[Term 1]**: [Short definition and where it lives.]
- **[Term 2]**: [Short definition and how it differs from similar terms.]

## Repository Map

Shared folder-level map for readers and agents. Describe directory responsibilities rather than listing every file; update only when a directory's role changes.

```text
[project-name]/
├── [src-or-content]/          # Single source of truth ([source files])
│   └── [sub-area]/            # [Specific responsibility]
│
├── [shared-or-core]/          # Shared code, styles, and design tokens
├── [data-or-config]/          # Structured data and configuration
├── [generated-output]/        # Generated outputs (produced by `[build command]`)
├── [tools-or-scripts]/        # Build, migration, and helper scripts
├── docs/                      # specs/, rules/, workflows/, guide/, templates/, design/, tech/, agents/
│   ├── agents/                # Portable agent pack: guardrails, failure log, Evals, workflows
│   └── README.md              # docs/ classification, placement rules, and feature navigation
├── skills/                    # Portable agent skills (repo-specific procedures live in docs/workflows/)
│
├── tests/                     # Automated tests (`[test command]`)
├── AGENTS.md                  # Root agent instructions and repo-wide invariants
├── HANDOFF.md                 # Latest stopping point for agent handoff
├── TODO.md                    # Unfinished and long-term tasks
├── REVIEW.md                  # Completed work awaiting human review
└── README.md                  # Project entry point and everyday workflow
```

## Everyday workflow

1. Edit [single source of truth].
2. Run `[build command]`.
3. Run `[test command]`.
4. Verify [affected page or interaction].

### Common commands

```bash
[build command]     # Rebuild outputs from source
[test command]      # Run automated test suite
[check command]     # Verify generated files / lint / formatting
[serve command]     # Run local preview
```

For full procedures, advanced CLI options, and edge cases, see `[docs/workflows/<name>-workflow.md]`.

## Deploy
<!-- optional -->

- Deployment target: [host]
- Trigger: [push or manual command]
- Required generated files (committed whitelist): [list]

## Documentation ownership

This is the only full map of which file owns what; other files link here in one line instead of copying it. `docs/` internal classification lives in `docs/README.md`.

- **Project and documentation entry points**
  - `README.md`: Shared entry point (quick start, terminology, repository map, everyday workflow, this map).
  - `docs/README.md`: `docs/` classification, placement rules, and feature-to-doc navigation.
  - `skills/README.md`: Portable skills index; each `SKILL.md` holds its own procedure.

- **Agent guidance and detailed docs**
  - `AGENTS.md`: Agent essentials, repo-wide invariants, and entry points.
  - Subsystem contracts: `docs/rules/*-rules.md` and nested `AGENTS.md` files.
  - `docs/agents/`: Portable agent pack (guardrails, provenance, Evals, workflows).
  - `docs/specs/`, `docs/rules/`, `docs/workflows/`, `docs/guide/`, `docs/templates/`, `docs/design/`, `docs/tech/`: Exact specs, must-follow rules, step-by-step procedures, judgment guides, fill-in templates, design rationale, and implementation notes.

- **Work tracking**
  - `HANDOFF.md`: Latest stopping point.
  - `TODO.md`: Unfinished and long-term tasks.
  - `REVIEW.md`: Completed work awaiting human review.

> (Template note — remove before saving: Link instead of duplicating. When a README section grows past a quick reference, extract it into `docs/guide/` and leave a concise summary plus link here.)
