# AGENTS

> (Template note — remove before saving `AGENTS.md`: Replace bracketed placeholders with your project's actual paths, commands, and contracts. Keep this root file under ~150 lines / ~12 KiB so agent tools never truncate it. Instead of dropping rules to save space, delegate subsystem-specific contracts to nested `AGENTS.md` or focused `docs/rules/` files and route to them below.)

Root instructions and **repo-wide non-regression invariants** for [Project name] ([tech stack with versions, e.g., Python 3.11 + static HTML/JS]). Shared terminology, repository map, everyday workflows, and the only full documentation-ownership map live in `README.md`; `docs/` classification and feature-to-doc routes live in `docs/README.md`.

## Related

- `README.md`: terminology, repository map, everyday workflow, and the full documentation-ownership map.
- `docs/`: contracts, procedures, guides, and implementation notes; enter through `docs/README.md`.
- `skills/`: portable task procedures; check triggers as described in Documentation & Skills below.

## Commands

Run the smallest relevant check first; run the full gate before handoff or cross-module changes:

```bash
[exact targeted test command]     # Single module / unit test
[exact lint or check command]     # Lint, type-check, or generated-file check
[exact build command]             # Regenerate outputs from source
[exact full test command]         # Full test suite / release gate
python3 tools/check_docs.py       # Doc links, template leftovers, AGENTS/HANDOFF size, TODO nesting
```

## Boundaries

### Always

- **Enter through the indexes first (unconditional)**: before any non-trivial task, do both steps in Documentation & Skills (`docs/README.md` routes, `skills/` triggers) and read `README.md` (Terminology, Repository Map, Documentation ownership). When resuming work, read `HANDOFF.md` and check `git status --short`.
- Read the matching subsystem contract (routed from `docs/README.md`) before editing files in that area; reuse existing components, clients, and design tokens from [token source].
- Keep documentation coherent as a whole: when editing any doc, read surrounding sections to prevent contradictions, duplication, or awkward local patches.
- Review your diff, relevant tests, generated outputs, and user-visible behavior (desktop and mobile when UI changes) before finishing; report what was verified and what was not.
- Update `HANDOFF.md` when in-progress state changes or when no work remains (target <= 2,000 tokens, hard limit 6 KiB UTF-8); never copy the backlog from `TODO.md`.
- **Personal content goes to the Vault**: when a private Vault is mounted ([Vault path setting, e.g., `APP_VAULT_DIR` in `.env`]), read its `AGENTS.md` first and write anything personal there: the user's own preferences, writing guides, drafts, notes, and progress. Write to this repo only what anyone who clones it can use. With no Vault, use the Git-ignored `docs/local/`. When unsure, treat it as personal.

### Ask first

- Installing new dependencies, deleting data, pushing, or deploying (unless already authorized by the task).
- When a contract is ambiguous or a fix would cross subsystem boundaries into a large refactor: report verified facts and the smallest workable option, then ask for the missing decision.

### Never

- Commit secrets, API keys, tokens, credentials, or URLs containing sensitive parameters.
- Hand-edit generated outputs produced by [build command] or maintain a second manual copy of [metadata, index, or data].
- Treat unassigned items in `TODO.md` or `REVIEW.md` as active work to resume.
- Hard-code [colors, URLs, or duplicated data] or bypass [shared client / data layer].

## Documentation & Skills

This file holds no task-to-document routes: they live in one place so they can grow without growing this file. No agent loads these folders automatically, so before any non-trivial task:

1. **`docs/`**: read `docs/README.md` and open every document it routes the task to. To add a route, edit `docs/README.md`, not this file.
2. **`skills/`**: list triggers with `grep -H '^description:' skills/*/SKILL.md`; when a description's `Use when ...` matches, read that `SKILL.md` in full and follow it, opening its `references/` as it directs. A new skill needs no route anywhere else.

Repo-specific procedures go in `docs/workflows/`; portable, self-contained ones go in `skills/` (placement rules in `docs/README.md`).

> (Template note — remove before saving: Do not add a "when X, read Y" table here. Put every task-to-document route in `docs/README.md` (Find by task / Feature navigation), so new docs never grow this file. If the project has no `skills/` yet, say so in step 2.)

## Repo-wide non-regression invariants

- **Single source of truth**: [content or data] lives at [path]; generated [output] comes reproducibly from [command].
- **Visibility & safety**: [Draft or private content] must never appear in public listings.
- **Shared chrome & tokens**: Shared navigation/layout lives at [path]; regenerate dependent pages after edits.
- **Minimal toolchain & artifacts**: Core workflow runs with [minimal toolchain]. Only whitelisted deployment artifacts ([list]) are committed; all other build outputs stay in `.gitignore`.
- **Reference examples**: Follow [good example path] for [pattern]; call APIs through [client path].

## Engineering discipline & tracking

- **Capture repeated procedures**: When a similar procedure is performed a second time, check existing workflows and skills first. Reuse or improve the existing home; otherwise document a repo-specific procedure in `docs/workflows/`, or create a portable, independently triggerable skill in `skills/`. Record its trigger, inputs, steps, verification, and boundaries; route it through the existing index. Keep repo-wide invariants and permission boundaries in `AGENTS.md`, and automate deterministic checks where practical.

- **Turn repeated mistakes into executable constraints**: Reproduce recurring bugs or review findings, tighten [API or module boundary] where feasible, and add a targeted automated check. Reserve prose rules for judgments that cannot be checked reliably.
- **Documentation ownership**: `README.md` (Documentation ownership) is the only full map of which file owns what; elsewhere, link to it in one line. Do not duplicate file-by-file maps or backlogs; update `docs/README.md` when routing changes and the `README.md` Repository Map only when a folder's responsibility changes.

> (Template note — remove before saving: If a subsystem grows distinct rules, add a nested `AGENTS.md` in that directory or a dedicated `docs/rules/*-rules.md` file and route to it from `docs/README.md`. Never let the root file grow past tool truncation limits.)
